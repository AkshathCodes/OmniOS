#!/usr/bin/env python3
"""Read-only PE import-table regression check; Python standard library only."""

import argparse
import struct
import sys


class PEError(Exception):
    pass


class PE:
    def __init__(self, path):
        self.path = path
        self.data = open(path, "rb").read()
        self.sections = []
        self.owned_thunk_tables = set()
        self.import_names = {}
        self._parse()

    def _unpack(self, fmt, off):
        size = struct.calcsize(fmt)
        if off < 0 or off + size > len(self.data):
            raise PEError("truncated PE structure")
        return struct.unpack_from(fmt, self.data, off)

    def _parse(self):
        if self.data[:2] != b"MZ":
            raise PEError("missing DOS signature")
        peoff, = self._unpack("<I", 0x3c)
        if self.data[peoff:peoff + 4] != b"PE\0\0":
            raise PEError("missing PE signature")
        machine, count, _, _, _, opt_size, _ = self._unpack("<HHIIIHH", peoff + 4)
        opt = peoff + 24
        magic, = self._unpack("<H", opt)
        self.machine = machine
        self.is_pe32_plus = magic == 0x20b
        if magic not in (0x10b, 0x20b):
            raise PEError("unsupported optional-header format")
        self.image_base, = self._unpack("<Q" if self.is_pe32_plus else "<I", opt + (24 if self.is_pe32_plus else 28))
        dirs_off = opt + (112 if self.is_pe32_plus else 96)
        self.directories = [self._unpack("<II", dirs_off + 8 * i) for i in range(16)]
        sh = opt + opt_size
        for i in range(count):
            off = sh + 40 * i
            name = self.data[off:off + 8].split(b"\0", 1)[0].decode("ascii", "replace")
            vsize, va, rawsize, rawoff = self._unpack("<IIII", off + 8)
            chars, = self._unpack("<I", off + 36)
            self.sections.append((name, va, max(vsize, rawsize), rawoff, rawsize, chars))
        self._read_imports()

    def rva_offset(self, rva, size=1):
        for _, va, span, raw, rawsize, _ in self.sections:
            if va <= rva and rva + size <= va + span:
                delta = rva - va
                if delta + size <= rawsize:
                    return raw + delta
        return None

    def section_at(self, rva):
        for section in self.sections:
            if section[1] <= rva < section[1] + section[2]:
                return section
        return None

    def _cstr(self, rva, limit=512):
        off = self.rva_offset(rva)
        if off is None:
            return None
        end = self.data.find(b"\0", off, min(off + limit, len(self.data)))
        if end < 0 or end == off:
            return None
        raw = self.data[off:end]
        if any(c < 0x20 or c > 0x7e for c in raw):
            return None
        return raw.decode("ascii")

    def _name_at(self, rva):
        off = self.rva_offset(rva, 3)
        if off is None:
            return None
        return self._cstr(rva + 2)

    def _mark_thunks(self, first_thunk):
        if not first_thunk:
            return
        width = 8 if self.is_pe32_plus else 4
        for i in range(1 << 16):
            rva = first_thunk + i * width
            off = self.rva_offset(rva, width)
            if off is None:
                break
            value, = self._unpack("<Q" if width == 8 else "<I", off)
            if not value:
                break
            self.owned_thunk_tables.add(rva)

    def _read_imports(self):
        imp_rva, imp_size = self.directories[1]
        if imp_rva:
            off = self.rva_offset(imp_rva, 20)
            if off is None:
                raise PEError("import directory is outside file-backed sections")
            width = 8 if self.is_pe32_plus else 4
            for i in range(min(4096, max(1, imp_size // 20 + 1))):
                d = self._unpack("<IIIII", off + i * 20)
                if not any(d):
                    break
                lookup, _, _, _, first = d
                self._mark_thunks(first)
                if lookup:
                    self._mark_thunks(lookup)
                    for j in range(1 << 16):
                        entoff = self.rva_offset(lookup + j * width, width)
                        if entoff is None:
                            break
                        value, = self._unpack("<Q" if width == 8 else "<I", entoff)
                        if not value:
                            break
                        ordinal_bit = 1 << (width * 8 - 1)
                        if not (value & ordinal_bit):
                            name_rva = value & (ordinal_bit - 1)
                            name = self._name_at(name_rva)
                            if name:
                                self.import_names[name_rva] = name

        delay_rva, delay_size = self.directories[13]
        if delay_rva:
            off = self.rva_offset(delay_rva, 32)
            if off is None:
                raise PEError("delay import directory is outside file-backed sections")
            for i in range(min(4096, max(1, delay_size // 32 + 1))):
                d = self._unpack("<IIIIIIII", off + i * 32)
                if not any(d):
                    break
                attrs, _, _, iat, int_rva, _, _, _ = d
                if not (attrs & 1):
                    iat = iat - self.image_base if iat >= self.image_base else iat
                    int_rva = int_rva - self.image_base if int_rva >= self.image_base else int_rva
                self._mark_thunks(iat)
                if int_rva:
                    self._mark_thunks(int_rva)
                    width = 8 if self.is_pe32_plus else 4
                    for j in range(1 << 16):
                        entoff = self.rva_offset(int_rva + j * width, width)
                        if entoff is None:
                            break
                        value, = self._unpack("<Q" if width == 8 else "<I", entoff)
                        if not value:
                            break
                        if not (value & (1 << (width * 8 - 1))):
                            nrva = value & ((1 << (width * 8 - 1)) - 1)
                            name = self._name_at(nrva)
                            if name:
                                self.import_names[nrva] = name

    def orphan_candidates(self):
        # The PE IAT directory identifies slots even when MSVC places them in
        # .rdata. Descriptor tables remain the authority for reachable slots.
        width = 8 if self.is_pe32_plus else 4
        candidates = []
        iat_rva, iat_size = self.directories[12]
        if not iat_rva or iat_size < width:
            raise PEError("missing or empty IAT data directory")
        start = (iat_rva + width - 1) & ~(width - 1)
        end = iat_rva + iat_size
        for rva in range(start, end - width + 1, width):
            if rva in self.owned_thunk_tables:
                continue
            off = self.rva_offset(rva, width)
            if off is None:
                raise PEError("IAT directory is outside file-backed sections")
            value, = self._unpack("<Q" if width == 8 else "<I", off)
            if not value:
                continue
            target = value - self.image_base if value >= self.image_base else value
            symbol = self.import_names.get(target) or self._name_at(target)
            if symbol:
                candidates.append((rva, target, symbol))
        return candidates


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pe", help="PE executable or DLL to inspect")
    args = parser.parse_args()
    try:
        pe = PE(args.pe)
    except (OSError, PEError, struct.error) as exc:
        print(f"ERROR: {exc}")
        return 2
    arch = "x64" if pe.machine == 0x8664 and pe.is_pe32_plus else f"machine=0x{pe.machine:04x}"
    print(f"File: {args.pe}")
    print(f"Architecture: {arch}")
    if arch != "x64":
        print("FAIL: expected x64 PE")
        return 1
    candidates = pe.orphan_candidates()
    if candidates:
        current_thread = [item for item in candidates if item[2] == "GetCurrentThreadId"]
        shown = current_thread or candidates[:12]
        for slot, target, symbol in shown:
            print(f"ORPHAN: IAT-like slot RVA 0x{slot:x} -> import-by-name RVA 0x{target:x} ({symbol})")
        if current_thread:
            print("FAIL: orphaned GetCurrentThreadId import reference")
        else:
            print(f"FAIL: {len(candidates)} orphan import reference(s); showing first {len(shown)}")
        return 1
    print("PASS: no orphan import references detected")
    return 0


if __name__ == "__main__":
    sys.exit(main())
