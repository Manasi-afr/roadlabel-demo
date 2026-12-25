# roadlabel demo

A page with real results, including clear mistakes, from a tool that labels Indian road photos by itself and asks a person when it is unsure.

**Open the page: https://manasi-afr.github.io/roadlabel-demo/**

**Try it on your own road photo: https://manasi-afr.github.io/roadlabel-demo/try/** It runs inside your browser, so your photo is not sent anywhere.

- Photos and true labels: [Indian Driving Dataset (IDD), IIIT Hyderabad](https://idd.insaan.iiit.ac.in). For non-commercial use only. Please do not copy the photos from here. Get them from IDD.
- Faces and number plates are hidden. If you see one that is not, please open an issue and it will be removed.
- The model in `try/` was trained on IDD, so it is for non-commercial use only. It started from D-FINE (Apache 2.0) and runs with ONNX Runtime Web (MIT). All licences: [try/NOTICES.txt](try/NOTICES.txt).
- The tool labels recordings. It must never control a vehicle, and its labels are not proof that anything is safe.
- A personal research project, not for sale, built with AI help.
