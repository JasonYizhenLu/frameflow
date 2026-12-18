from PIL import Image,ImageDraw,ImageFont
import subprocess
def font(n):return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',n)
p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgb24','-video_size','960x540','-framerate','6','-i','-','-c:v','libvpx-vp9','-crf','22','-b:v','0','demo.webm'],stdin=subprocess.PIPE)
for step in range(5):
 im=Image.new('RGB',(960,540),'#121722');d=ImageDraw.Draw(im)
 def t(x,y,v,c='#f6f7fd',n=17):d.text((x,y),v,fill=c,font=font(n))
 d.rectangle((0,0,960,49),fill='#252b38');t(28,13,'WORKBENCH    /    revenue-app                         main    01.0'+str(step))
 d.rectangle((0,50,210,540),fill='#1b212e')
 for i,x in enumerate(['Describe task','Edit chart.ts','Run tests','Fix empty data','Preview result']):
  if i==step:d.rectangle((10,91+i*52,202,134+i*52),fill='#295453')
  t(20,103+i*52,x,'#8ff4df' if i==step else '#9da7bc',16)
 labels=['Ask AI to build a revenue chart','Review the generated component','Run unit tests','Handle an empty series','Check the preview']
 t(245,89,labels[step],'#9efad8',25)
 if step==0:
  d.rounded_rectangle((245,175,925,392),18,fill='#262e3e')
  t(265,202,'Create a weekly revenue chart.\nUse a teal line and include an empty state.\n\nAdd a test for missing data.')
  t(738,346,'Generate  >','#8ff4df',21)
 if step in [1,3]:
  for i,line in enumerate(['export function revenue(data) {','  const points = data.map(x => x.value)','  if (!points.length) return <Empty />' if step==3 else '','  const peak = Math.max(...points)','  return <Chart values={points} max={peak} />','}']):
   if step==3 and i==2:d.rectangle((246,248,919,283),fill='#265655')
   t(255,167+i*42,str(i+1)+'   '+line,'#f2ccff' if i in [0,3] else '#ceeaff',18)
  t(247,458,'Saved  /  All tests passed' if step==3 else 'Pending review','#94f6d9')
 if step==2:
  d.rectangle((240,157,930,470),fill='#090c12')
  t(260,184,'$ npm test\n\nPASS  renders weekly totals','#c8ffde')
  t(260,282,'FAIL  empty series\nExpected empty state, received -Infinity','#ff9782',19)
 if step==4:
  d.rounded_rectangle((240,145,925,480),15,fill='#edf8f4')
  t(268,172,'Weekly revenue      +12.8%','#175747',23)
  d.line([(275+i*60,y) for i,y in enumerate([435,420,372,390,367,311,284,306,265,274,228])],fill='#12987d',width=7)
 for f in range(16):
  frame=im.copy();x=310+step*80+f*8
  ImageDraw.Draw(frame).polygon([(x,405),(x+5,429),(x+18,420)],fill='white',outline='black')
  p.stdin.write(frame.tobytes())
p.stdin.close();assert p.wait()==0
