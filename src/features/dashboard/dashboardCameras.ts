// Camera images downloaded from the supplied HTML mockup into public/images/dashboard.
export const dashboardCameras = [
  {
    "title": "Bay 04 Pipeline Array",
    "cameraId": "CAM-04",
    "status": "online",
    "caption": "All hydraulic manifolds operational · Delta P: 2.1 bar",
    "imageUrl": "/images/dashboard/camera-1.jpg"
  },
  {
    "title": "Robotic Cell C-2",
    "cameraId": "CAM-11",
    "status": "online",
    "caption": "Arm speed: 1.4 m/s · Torque calibration validated",
    "imageUrl": "/images/dashboard/camera-2.jpg"
  },
  {
    "title": "MCC Power Substation",
    "cameraId": "CAM-08",
    "status": "standby",
    "caption": "Phase load: 480V balanced · Bus temperature: 38°C",
    "imageUrl": "/images/dashboard/camera-3.jpg"
  }
] as const
