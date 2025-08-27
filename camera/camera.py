import cv2
import easyocr
import requests

API_URL = "http://localhost:5000/api/entry"

# Load camera
cap = cv2.VideoCapture(0)
reader = easyocr.Reader(['en'])

while True:
    ret, frame = cap.read()
    if not ret:
        break

    # Display live feed
    cv2.imshow("Parking Camera", frame)

    # Press 'c' to capture
    key = cv2.waitKey(1)
    if key == ord('c'):
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        result = reader.readtext(gray)

        if result:
            vehicleNumber = result[0][-2].replace(" ", "")
            print("Detected:", vehicleNumber)

            # Send to backend
            requests.post(API_URL, json={"vehicleNumber": vehicleNumber})

    # Press 'q' to quit
    if key == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()
