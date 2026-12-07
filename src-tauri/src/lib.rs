use serde::Serialize;
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Emitter, Manager, PhysicalPosition, PhysicalSize, Runtime, WebviewWindow,
};

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BatteryStatus {
    percent: u8,
    charging: bool,
    plugged_in: bool,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SystemStatus {
    battery: Option<BatteryStatus>,
    volume: Option<f32>,
    platform: &'static str,
}

#[tauri::command]
fn get_system_status() -> SystemStatus {
    SystemStatus {
        battery: battery_status(),
        volume: master_volume().ok(),
        platform: std::env::consts::OS,
    }
}

#[tauri::command]
fn set_master_volume(volume: f32) -> Result<f32, String> {
    if !volume.is_finite() || !(0.0..=1.0).contains(&volume) {
        return Err("Volume must be between 0 and 1".into());
    }
    set_platform_volume(volume)
}

#[tauri::command]
fn set_island_state<R: Runtime>(
    window: WebviewWindow<R>,
    state: String,
    width: String,
) -> Result<(), String> {
    let dashboard_width = match width.as_str() {
        "compact" => 1010.0,
        "standard" => 1190.0,
        "wide" => 1376.0,
        _ => return Err("Unknown dashboard width".into()),
    };
    let (width, height) = match state.as_str() {
        "collapsed" => (220.0, 54.0),
        "contextual" => (406.0, 110.0),
        "quick" => (584.0, 470.0),
        "palette" => (670.0, 520.0),
        "dashboard" => (dashboard_width, 820.0),
        _ => return Err("Unknown island state".into()),
    };
    position_and_size(&window, width, height).map_err(|e| e.to_string())
}

fn position_and_size<R: Runtime>(window: &WebviewWindow<R>, width: f64, height: f64) -> tauri::Result<()> {
    if let Some(monitor) = window.current_monitor()?.or(window.primary_monitor()?) {
        let scale = monitor.scale_factor();
        let area = monitor.work_area();
        let margin = (12.0 * scale).round() as u32;
        let width_px = ((width * scale).round() as u32).min(area.size.width);
        let height_px = ((height * scale).round() as u32)
            .min(area.size.height.saturating_sub(margin).max(1));
        let x = area.position.x + ((area.size.width - width_px) / 2) as i32;
        let y = area.position.y + margin as i32;
        window.set_size(PhysicalSize::new(width_px, height_px))?;
        window.set_position(PhysicalPosition::new(x, y))?;
    } else {
        window.set_size(tauri::LogicalSize::new(width, height))?;
    }
    Ok(())
}

fn build_tray<R: Runtime>(app: &AppHandle<R>) -> tauri::Result<()> {
    let show = MenuItem::with_id(app, "show", "Show OmniOS", true, None::<&str>)?;
    let hide = MenuItem::with_id(app, "hide", "Hide OmniOS", true, None::<&str>)?;
    let quit = MenuItem::with_id(app, "quit", "Quit OmniOS", true, None::<&str>)?;
    let menu = Menu::with_items(app, &[&show, &hide, &quit])?;

    let icon = tauri::image::Image::from_bytes(include_bytes!("../icons/icon.png"))?;
    TrayIconBuilder::new()
        .icon(icon)
        .menu(&menu)
        .show_menu_on_left_click(false)
        .tooltip("OmniOS")
        .on_menu_event(|app, event| match event.id().as_ref() {
            "show" => show_window(app),
            "hide" => hide_window(app),
            "quit" => app.exit(0),
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                if let Some(window) = tray.app_handle().get_webview_window("main") {
                    if window.is_visible().unwrap_or(false) {
                        let _ = window.hide();
                        let _ = tray.app_handle().emit("tray-action", "hide");
                    } else {
                        show_window(tray.app_handle());
                    }
                }
            }
        })
        .build(app)?;
    Ok(())
}

fn show_window<R: Runtime>(app: &AppHandle<R>) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.show();
        let _ = window.set_focus();
        let _ = app.emit("tray-action", "show");
    }
}

fn hide_window<R: Runtime>(app: &AppHandle<R>) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.hide();
        let _ = app.emit("tray-action", "hide");
    }
}

#[cfg(target_os = "windows")]
fn battery_status() -> Option<BatteryStatus> {
    use windows::Win32::System::Power::{GetSystemPowerStatus, SYSTEM_POWER_STATUS};
    let mut status = SYSTEM_POWER_STATUS::default();
    // SAFETY: Windows fills the initialized status structure for this process.
    unsafe { GetSystemPowerStatus(&mut status).ok()? };
    (status.BatteryLifePercent != 255).then_some(BatteryStatus {
        percent: status.BatteryLifePercent,
        charging: status.BatteryFlag != 255 && (status.BatteryFlag & 8) != 0,
        plugged_in: status.ACLineStatus == 1,
    })
}

#[cfg(not(target_os = "windows"))]
fn battery_status() -> Option<BatteryStatus> {
    use std::fs;
    let root = std::path::Path::new("/sys/class/power_supply");
    for entry in fs::read_dir(root).ok()?.flatten() {
        let path = entry.path();
        if fs::read_to_string(path.join("type")).ok()?.trim() == "Battery" {
            let percent = fs::read_to_string(path.join("capacity")).ok()?.trim().parse().ok()?;
            let status = fs::read_to_string(path.join("status")).ok()?;
            let charging = status.trim() == "Charging";
            return Some(BatteryStatus { percent, charging, plugged_in: charging || status.trim() == "Full" });
        }
    }
    None
}

#[cfg(target_os = "windows")]
fn with_default_audio_endpoint<T>(
    action: impl FnOnce(&windows::Win32::Media::Audio::Endpoints::IAudioEndpointVolume)
        -> windows::core::Result<T>,
) -> Result<T, String> {
    use windows::Win32::Foundation::RPC_E_CHANGED_MODE;
    use windows::Win32::Media::Audio::{
        eMultimedia, eRender, IMMDeviceEnumerator, MMDeviceEnumerator,
    };
    use windows::Win32::System::Com::{
        CoCreateInstance, CoInitializeEx, CoUninitialize, CLSCTX_ALL, COINIT_APARTMENTTHREADED,
    };

    // Only release the COM reference initialized here. The command can also
    // run on an existing COM apartment, whose lifetime is owned by the host.
    unsafe {
        let initialize = CoInitializeEx(None, COINIT_APARTMENTTHREADED);
        if initialize != RPC_E_CHANGED_MODE {
            initialize.ok().map_err(|error| error.to_string())?;
        }
        let result = (|| {
            let enumerator: IMMDeviceEnumerator =
                CoCreateInstance(&MMDeviceEnumerator, None, CLSCTX_ALL)?;
            let device = enumerator.GetDefaultAudioEndpoint(eRender, eMultimedia)?;
            let endpoint = device.Activate(CLSCTX_ALL, None)?;
            action(&endpoint)
        })();
        if initialize.is_ok() {
            CoUninitialize();
        }
        result.map_err(|error: windows::core::Error| error.to_string())
    }
}

#[cfg(target_os = "windows")]
fn master_volume() -> Result<f32, String> {
    with_default_audio_endpoint(|endpoint| unsafe { endpoint.GetMasterVolumeLevelScalar() })
}

#[cfg(not(target_os = "windows"))]
fn master_volume() -> Result<f32, String> {
    Err("Master volume control is available on Windows only".into())
}

#[cfg(target_os = "windows")]
fn set_platform_volume(volume: f32) -> Result<f32, String> {
    with_default_audio_endpoint(|endpoint| unsafe {
        endpoint.SetMasterVolumeLevelScalar(volume, std::ptr::null())?;
        endpoint.GetMasterVolumeLevelScalar()
    })
}

#[cfg(not(target_os = "windows"))]
fn set_platform_volume(_volume: f32) -> Result<f32, String> {
    Err("Master volume control is available on Windows only".into())
}

pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            if let Some(window) = app.get_webview_window("main") {
                position_and_size(&window, 220.0, 54.0)?;
                window.show()?;
            }
            build_tray(app.handle())?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![get_system_status, set_master_volume, set_island_state])
        .run(tauri::generate_context!())
        .expect("error while running OmniOS");
}
