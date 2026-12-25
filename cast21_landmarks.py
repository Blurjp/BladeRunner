"""Optional 468-point fit for the six existing fictional portraits. No network."""
import cv2,mediapipe as mp,numpy as np,json
from pathlib import Path
root=Path(__file__).resolve().parent
faces={}
with mp.solutions.face_mesh.FaceMesh(static_image_mode=True,max_num_faces=1,min_detection_confidence=.29,refine_landmarks=True) as face:
 for i in range(6):
  im=cv2.imread(str(root/'visuals20'/f'{i+22}.jpg'))
  h,w=im.shape[:2]
  result=face.process(cv2.cvtColor(im,cv2.COLOR_BGR2RGB))
  assert result.multi_face_landmarks
  a=np.array([[p.x*w,p.y*h,p.z*w] for p in result.multi_face_landmarks[0].landmark])
  faces[i]={'size':[w,h],'landmarks':a[:468].round(3).tolist()}
  print(i,a[[33,263,1,13,14,152],:2].round().astype(int).tolist())
(root/'cast21_landmarks.json').write_text(json.dumps(faces,separators=(',',':')))
