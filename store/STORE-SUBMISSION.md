# OmniOS Microsoft Store submission

Use a new OmniOS product in the same Microsoft Partner Center publisher account as Omni Tutor. Match the previous release settings with a free price, Private audience, only the Microsoft account used for Store installation, and no switch to public availability.

## Package identity

In the OmniOS product, open **Product management → Product identity**. Use the exact values for `Package/Identity/Name`, `Package/Identity/Publisher`, and `Package/Properties/PublisherDisplayName`. Omni Tutor has its own identity. The account may provide the same publisher for both products.

The packer uses the Windows x64 payload and Store artwork in this kit. It creates an unsigned MSIX for the Packages page in Partner Center. Microsoft handles signing as part of Store distribution after certification.

On a Windows build machine, use the Windows SDK's MakeAppx.exe. On Linux, use Microsoft's MSIX SDK makemsix built with packaging enabled. PowerShell example where MakeAppx.exe is on PATH

```powershell
python .\prepare_msix.py --release .\OmniOS-Windows-x64.zip --identity-name "<OmniOS identity name>" --publisher "<OmniOS publisher>" --publisher-display-name "<publisher display name>" --packer MakeAppx.exe --output .\OmniOS.msix
```

The default package version is 1.0.0.0. Set `--version` to a higher four-part version if the OmniOS product already has a package. The final component stays zero.

## Listing draft

### Name

OmniOS

### Short description

A compact Windows workspace for quick controls, focus, and study planning.

### Description

Open OmniOS from the top-center island for Quick Controls, or expand it to a full workspace. Start a focus timer, organize local Deck shortcuts, and explore the sample study timetable and tutoring views. On supported Windows devices, OmniOS reads battery status and can adjust master volume when requested. The current release is a preview with sample academics, tutoring, media, and Legion telemetry.

### Category

Productivity

### Desktop screenshot

`OmniOS-Desktop-Preview.png` shows the prototype interface at 1440 × 900. Check the packaged app on Windows and confirm the screenshot matches before submission.

### Restricted-capability explanation for certification

OmniOS is a packaged Windows desktop application with an always-on-top island and a system tray icon. It uses `runFullTrust` to run its desktop entry point and access Windows APIs for its overlay, tray, battery status, and user-requested master-volume changes. It runs at the desktop user's normal privilege level.

### Reviewer instructions

Launch OmniOS from Start. Click the OmniOS island at the top center of the screen to open Quick Controls. Select **Open dashboard** to see the full workspace. Use the tray icon's **Quit OmniOS** action to exit. Review the clearly labeled sample data in Academics and Legion.

## Submission

Verify Windows launch, island and tray behavior before certification. Review age ratings, data disclosures, certification notes, and the final audience in Partner Center. Publish the reviewed privacy policy at a public HTTPS URL and use that URL in the listing.

Upload the MSIX to the OmniOS product and choose Windows Desktop. Confirm Partner Center accepts the version, architecture, identity, and restricted capability declaration. Submit for certification from the publisher account. Follow the Store link after the private release is live, using the account in the private audience.
