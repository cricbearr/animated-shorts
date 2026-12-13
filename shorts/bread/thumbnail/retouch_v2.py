# v2 plate retouch (cover only): the cold-vapour squiggles above the loaf read as steam (hot), the opposite of the
# message. Inpaint them out and put three frost glints (4-point stars) there instead. Usage: python3 retouch_v2.py
import cv2, numpy as np
im = cv2.imread("v2_plate.png")
x0, y0, x1, y1 = 700, 1040, 900, 1125
roi = im[y0:y1, x0:x1]
hsv = cv2.cvtColor(roi, cv2.COLOR_BGR2HSV)
mask = ((hsv[..., 2] > 200) & (hsv[..., 1] < 60)).astype(np.uint8) * 255
mask = cv2.dilate(mask, np.ones((5, 5), np.uint8), 1)
full = np.zeros(im.shape[:2], np.uint8); full[y0:y1, x0:x1] = mask
im = cv2.inpaint(im, full, 6, cv2.INPAINT_TELEA)
def star(cx, cy, r, w):
    pts = np.array([[cx, cy - r], [cx + w, cy - w], [cx + r, cy], [cx + w, cy + w], [cx, cy + r], [cx - w, cy + w], [cx - r, cy], [cx - w, cy - w]], np.int32)
    cv2.fillPoly(im, [pts], (255, 255, 255), cv2.LINE_AA)
    cv2.polylines(im, [pts], True, (38, 23, 36), 3, cv2.LINE_AA)
star(735, 1072, 26, 7); star(800, 1050, 18, 5); star(985, 1180, 22, 6)
cv2.imwrite("v2b_plate.png", im)
print("wrote v2b_plate.png")
