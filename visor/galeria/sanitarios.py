def fixture(x,y,z,side,WC=True):
 def p(a,d):return (x+d,y+a) if side else (x+a,y-d)
 def block(a,d,v,w,t,h,m,r):
  xx,yy=p(a,d);u,l=(t,w) if side else (w,t)
  B(xx-u/2,yy-l/2,z+v,u,l,h,m,r)
 def bowl(d,v,w,t,h,m):
  xx,yy=p(0,d);ball(xx,yy,z+v,t if side else w,w if side else t,h,m)
 block(0,.26,0,.275,.415,.36,white,.085);bowl(.35,.28,.176,.246,.135,white)
 block(0,.305,.325,.365,.55,.095,white,.045)
 if WC:
  block(0,.115,.4,.35,.17,.405,white,.035);block(0,.115,.80,.36,.18,.03,white,.012)
  bowl(.42,.424,.177,.235,.031,cream);block(0,.405,.443,.36,.45,.039,white,.018)
  cyl(*p(0,.12),z+.83,.032,.006,steel)
 else:
  bowl(.36,.42,.14,.17,.01,tile);cyl(*p(0,.115),z+.42,.019,.118,steel)
  rod((*p(0,.11),z+.524),(*p(0,.23),z+.524),.016,steel)
def rain(x,y,z):
 cyl(x,y,z+2.11,.14,.032,dark);cyl(x,y,z+2.14,.013,.66,dark)
 for i in range(20):cyl(x+cos(i*pi/10)*.11,y+sin(i*pi/10)*.11,z+2.105,.003,.006,steel)
def bath(x,y,z):
 for i in range(5):
  for j in range(5):B(x+i*.56,y+1.484,z+j*.56,.558,.016,.558,tile,.001)
 for i in range(3):
  for j in range(5):B(x+i*.52,y+.001,z+j*.56,.518,.015,.558,trav,.001)
 B(x,y,z+.001,.80,1.5,.035,white)
 rain(x+.36,y+.6,z)
 for dy in [.02,.73]:B(x+.78,y+dy,z+.03,.012,.75,2.04,glass)
 for dy in [.02,.75,1.47]:B(x+.78,y+dy,z+.035,.022,.021,2.03,dark)
 B(x+.78,y,z+2.06,.024,1.50,.028,dark)
 B(x+.78,y+.80,z+1,.06,.025,.23,dark)
 fixture(2.37,7.80,z,False,False);fixture(3.07,7.80,z,False)
 B(3.44,7.42,z+.33,.55,.38,.52,oak);B(3.43,7.41,z+.84,.57,.40,.05,white)
 ball(3.705,7.59,z+.90,.213,.136,.042,cream)
 cyl(3.70,7.73,z+.89,.015,.19,dark);B(3.69,7.6,z+1.055,.02,.14,.025,dark)
 B(3.45,7.79,z+1.15,.53,.013,.97,mirror);B(3.45,7.75,z+2.13,.53,.036,.021,led)
 spots(2.13,6.99,H,92);light((1.32,7.05,z+1.7),(3,7,z+.88),48,.7,(.9,.96,1))
 light((3.70,7.67,z+2.13),(3.7,7,z+1),15,.48)
