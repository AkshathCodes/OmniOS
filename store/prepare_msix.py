"""Package the OmniOS Windows x64 release for a Microsoft Store submission."""

import argparse
import re
import shutil
import struct
import subprocess
import tempfile
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile


FOUNDATION = "http://schemas.microsoft.com/appx/manifest/foundation/windows10"
UAP = "http://schemas.microsoft.com/appx/manifest/uap/windows10"
RESCAP = "http://schemas.microsoft.com/appx/manifest/foundation/windows10/restrictedcapabilities"
RELEASE_ROOT = "OmniOS"
LOGOS = ("StoreLogo.png", "Square44x44Logo.png", "Square150x150Logo.png")
HERE = Path(__file__).resolve().parent

ET.register_namespace("", FOUNDATION)
ET.register_namespace("uap", UAP)
ET.register_namespace("rescap", RESCAP)


def element(parent, namespace, tag, attributes=None):
    return ET.SubElement(parent, f"{{{namespace}}}{tag}", attributes or {})


def write_manifest(path, name, publisher, publisher_display_name, version):
    root = ET.Element(f"{{{FOUNDATION}}}Package", {"IgnorableNamespaces": "uap rescap"})
    element(root, FOUNDATION, "Identity", {
        "Name": name,
        "Publisher": publisher,
        "Version": version,
        "ProcessorArchitecture": "x64",
    })
    props = element(root, FOUNDATION, "Properties")
    for tag, value in {
        "DisplayName": "OmniOS",
        "PublisherDisplayName": publisher_display_name,
        "Description": "A compact Windows desktop workspace.",
        "Logo": r"Assets\StoreLogo.png",
    }.items():
        element(props, FOUNDATION, tag).text = value

    dependencies = element(root, FOUNDATION, "Dependencies")
    element(dependencies, FOUNDATION, "TargetDeviceFamily", {
        "Name": "Windows.Desktop",
        "MinVersion": "10.0.22000.0",
        "MaxVersionTested": "10.0.22000.0",
    })
    resources = element(root, FOUNDATION, "Resources")
    element(resources, FOUNDATION, "Resource", {"Language": "en-us"})
    applications = element(root, FOUNDATION, "Applications")
    application = element(applications, FOUNDATION, "Application", {
        "Id": "App",
        "Executable": "OmniOS.exe",
        "EntryPoint": "Windows.FullTrustApplication",
    })
    element(application, UAP, "VisualElements", {
        "DisplayName": "OmniOS",
        "Description": "A compact Windows desktop workspace.",
        "BackgroundColor": "#241B35",
        "Square44x44Logo": r"Assets\Square44x44Logo.png",
        "Square150x150Logo": r"Assets\Square150x150Logo.png",
    })
    capabilities = element(root, FOUNDATION, "Capabilities")
    element(capabilities, RESCAP, "Capability", {"Name": "runFullTrust"})
    ET.indent(root)
    ET.ElementTree(root).write(path, encoding="utf-8", xml_declaration=True)


def assert_x64_pe(path):
    with path.open("rb") as stream:
        header = stream.read(64)
        if len(header) < 64 or header[:2] != b"MZ":
            raise ValueError(f"{path.name} is missing a Windows executable header.")
        offset = struct.unpack_from("<I", header, 60)[0]
        stream.seek(offset)
        if stream.read(6) != b"PE\x00\x00\x64\x86":
            raise ValueError(f"{path.name} must be an x64 Windows binary.")


def stage_payload(release, staging):
    with ZipFile(release) as archive:
        for filename in ("OmniOS.exe", "WebView2Loader.dll", "THIRD_PARTY_NOTICES.md"):
            destination = staging / filename
            with archive.open(f"{RELEASE_ROOT}/{filename}") as source, destination.open("wb") as target:
                shutil.copyfileobj(source, target)
        accepted_licenses = ("geist.txt", "lucide.txt", "react.txt", "react-dom.txt")
        licenses = staging / "licenses"
        licenses.mkdir()
        for name in accepted_licenses:
            with archive.open(f"{RELEASE_ROOT}/licenses/{name}") as source, (licenses / name).open("wb") as target:
                shutil.copyfileobj(source, target)
    for name in ("OmniOS.exe", "WebView2Loader.dll"):
        assert_x64_pe(staging / name)
    assets = staging / "Assets"
    assets.mkdir()
    for name in LOGOS:
        shutil.copyfile(HERE / "assets" / name, assets / name)


def validate_version(version):
    if not re.fullmatch(r"[0-9]{1,5}(?:\.[0-9]{1,5}){3}", version):
        return False
    parts = [int(part) for part in version.split(".")]
    return all(part <= 65535 for part in parts) and parts[-1] == 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--release", type=Path, required=True, help="Path to the OmniOS Windows x64 portable ZIP")
    parser.add_argument("--identity-name", required=True, help="Partner Center Package/Identity/Name for OmniOS")
    parser.add_argument("--publisher", required=True, help="Partner Center Package/Identity/Publisher for OmniOS")
    parser.add_argument("--publisher-display-name", required=True, help="Partner Center Package/Properties/PublisherDisplayName")
    parser.add_argument("--version", default="1.0.0.0", help="Four-part Store package version")
    parser.add_argument("--packer", required=True, help="Path to MakeAppx.exe or the MSIX SDK makemsix executable")
    parser.add_argument("--output", type=Path, required=True, help="New .msix package path")
    args = parser.parse_args()
    if not re.fullmatch(r"[A-Za-z0-9.\-]{3,50}", args.identity_name):
        parser.error("Provide the exact package identity name listed in Partner Center.")
    if not args.publisher.strip() or not args.publisher_display_name.strip():
        parser.error("The Store publisher and publisher display name are required.")
    if not validate_version(args.version):
        parser.error("Use a four-part package version with components from 0 to 65535 and a zero revision.")
    if args.output.suffix.lower() != ".msix" or args.output.exists():
        parser.error("The output must be a new .msix file.")
    if not args.release.is_file():
        parser.error("The OmniOS Windows release ZIP could not be found.")
    if not (packer := shutil.which(args.packer)):
        parser.error("The supplied MakeAppx or makemsix executable could not be found.")

    with tempfile.TemporaryDirectory(prefix="omnios-store-") as working:
        work = Path(working)
        staging = work / "payload"
        staging.mkdir()
        package = work / "OmniOS.msix"
        stage_payload(args.release, staging)
        write_manifest(staging / "AppxManifest.xml", args.identity_name, args.publisher, args.publisher_display_name, args.version)
        if Path(packer).stem.lower() == "makeappx":
            pack_args = ["pack", "/d", str(staging), "/p", str(package)]
        elif Path(packer).stem.lower() == "makemsix":
            pack_args = ["pack", "-d", str(staging), "-p", str(package)]
        else:
            parser.error("The packer must be named MakeAppx.exe or makemsix.")
        subprocess.run([packer, *pack_args], check=True)
        with ZipFile(package) as archive:
            if "AppxBlockMap.xml" not in archive.namelist() or archive.testzip() is not None:
                raise ValueError("Package verification failed.")
        args.output.parent.mkdir(parents=True, exist_ok=True)
        created_output = False
        try:
            with package.open("rb") as packaged, args.output.open("xb") as output:
                created_output = True
                shutil.copyfileobj(packaged, output)
        except OSError:
            if created_output:
                args.output.unlink(missing_ok=True)
            raise


if __name__ == "__main__":
    main()
