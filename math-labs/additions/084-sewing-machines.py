# Addition by hand: the sewing machine (exec'd by build.py). Lab 1 is 3D.
add_expansion('sewing-machines','Sewing machines: the lockstitch and the hook','ミシン：本縫いと釜',r"""Hand sewing passes the whole needle through the cloth and pulls the thread after it, and no machine can do that, because a machine cannot let go of its needle. The sewing machine solved the problem by changing the stitch.

Its needle has the eye at the point and never passes through; it only dips a loop of thread below the cloth and withdraws. Underneath, a second thread is passed through that loop before it is pulled tight, so that the two threads lock together inside the cloth.

Passing a thread through a loop sounds simple and is the whole difficulty: it means taking a loop that is fixed at both ends right round a spool of thread. These experiments run the needle and hook through a stitch, balance the two threads, and speed the machine up.""",r"""手縫いでは、針全体を布に通し、その後から糸を引きます。機械には、これができません。機械は、針を手放せないからです。ミシンは、縫い目を変えることで、この問題を解決しました。

ミシンの針は、先端に穴があり、布を通り抜けることはありません。糸の輪を布の下に差し入れ、引き返すだけです。布の下では、その輪が引き締められる前に、二本目の糸が輪に通されます。こうして、二本の糸が布の中で絡み合います。

輪に糸を通すというのは、簡単に聞こえますが、難しさのすべてがそこにあります。両端が固定された輪を、糸巻きの周りにぐるりと一周させなければならないからです。ここでの実験では、針と釜を 1 針分動かし、二本の糸のつり合いを取り、ミシンの速さを上げます。""",'engineering','Periodic motion, tension, velocity and acceleration','周期運動、張力、速度と加速度','E. Howe · Improvement in sewing-machines, US Patent 4,750 (1846)','https://patents.google.com/patent/US4750A/en',[
L('lockstitch-hook','1. One stitch','1. 1 針の動き',
 r"""Follow one turn of the main shaft. The needle descends, pierces the cloth and carries the upper thread, which runs down a groove in its front, to the bottom of its stroke. As it starts to rise, the thread on the grooved side slides back up with it, but the thread on the other side is gripped by the cloth and cannot, so it buckles outward into a small loop just above the eye.

Try: Turn the main shaft by hand and stop where the point of the hook enters the loop of thread.

At that instant the point of a hook, turning in a circle beside the needle, enters the loop. The hook carries the loop outward and round a case that holds the bobbin of lower thread; the case sits loose in the hook, so the loop can slide over it completely. Having gone all the way round, the loop drops off the hook.

A lever above the needle, which has been feeding out slack to let the loop grow, now rises and pulls the loop up into the cloth, dragging the lower thread with it. Then the cloth is moved on by one stitch.""",
 r"""主軸の 1 回転を追ってみます。針は下がり、布を貫き、針の前面の溝に沿って走る上糸を、行程の最下点まで運びます。針が上がり始めると、溝のある側の糸は針と一緒に滑って上がりますが、反対側の糸は布に挟まれて上がれないので、外側にたわんで、針穴のすぐ上に小さな輪を作ります。

試す：主軸を手で回して、釜の剣先が糸の輪に入るところで止めてください。

その瞬間に、針の脇で円を描いて回る釜の剣先が、輪の中に入ります。釜は、輪を外側へ引き出し、下糸のボビンを収めたケースの周りに運びます。ケースは釜の中に緩く収まっているので、輪はその上を完全に滑って越えられます。一周し終えると、輪は釜から外れます。

針の上にある天びんは、輪が大きくなれるように糸のたるみを繰り出していましたが、ここで上がり、輪を布の中へ引き上げ、下糸も一緒に引き込みます。その後、布が 1 針分送られます。""",
 [('Height of the needle','針の高さ',r"z_{\rm needle}=z_0+r\cos\theta"),
  ('Angle of the hook','釜の角度',r"\theta_{\rm hook}=2\theta+\text{const}"),
  ('Rate','速さ',r"\text{one stitch per turn of the shaft}")],
 r'The needle point moves between 14 mm above the cloth and 10 mm below it. It is at the bottom at 180° and has risen 1.1 mm by 205°, when the hook point arrives. The hook turns twice for each stitch, so it has carried the loop through 340° by the time the shaft reaches 375°, that is 15° into the next turn. The take-up lever is lowest at 250° and highest at 70°, a movement of 18 mm, and the cloth is fed between 290° and 70°, while the needle is clear of it.',
 r'針先は、布の上 14 mm から、布の下 10 mm の間を動きます。180° で最下点にあり、釜の剣先が到着する 205° までに 1.1 mm 上がっています。釜は 1 針ごとに 2 回転するので、主軸が 375°、つまり次の回転の 15° に達するまでに、輪を 340° 運んでいます。天びんは 250° で最も低く、70° で最も高くなり、動きは 18 mm です。布は、針が布から抜けている 290° から 70° の間に送られます。',
 r'The parts are drawn to scale but simplified: a plain ring for the hook, no presser-foot spring, feed dogs or tension springs, and the needle moving as a pure cosine. The thread is drawn as straight runs and a smooth loop, and the stitch is made longer than usual so that it can be seen. Real hooks are shaped so that the loop is spread wide enough to clear the bobbin case and is released at exactly the right moment.',
 r'部品は縮尺どおりですが、単純化しています。釜は単純な輪とし、押さえのばね、送り歯、糸調子のばねは省き、針は純粋な余弦で動くとしています。糸は、まっすぐな部分と滑らかな輪として描き、縫い目は、見えるように普通より長くしています。実際の釜は、輪がボビンケースを越えられるほど大きく広がり、ちょうど良い瞬間に外れるような形に作られています。',
 r'Why must the needle have already begun to rise when the hook arrives?',r'釜が到着するとき、針がすでに上がり始めていなければならないのはなぜですか。',
 r'While the needle is still going down the thread lies tight along it and there is nothing for the hook to enter. The loop is thrown only when the needle reverses and the thread, held by the cloth, has to buckle. Too early and the hook misses; too late and the loop has collapsed. This timing is what a mechanic adjusts.',
 r'針がまだ下がっている間は、糸は針に沿ってぴんと張っていて、釜が入るすき間がありません。輪ができるのは、針が向きを変え、布に挟まれた糸がたわまなければならなくなったときだけです。早すぎると、釜は輪を逃します。遅すぎると、輪はつぶれています。整備士が調整するのは、このタイミングです。',
 [p('th','Main shaft angle (degrees)','主軸の角度（度）',0,355,5,230),c('run','Motion','動き',0,1,1,1,[['step by hand','手で進める'],['run','動かす']])]),
L('stitch-tension','2. Where the threads lock','2. 糸が交わる位置',
 r"""In a finished lockstitch the upper thread runs along the top of the cloth and the lower thread along the bottom, and at every needle hole they cross. Where in the thickness of the cloth they cross is decided by a tug of war.

Try: Make one thread tighter than the other and watch the crossing move toward it, then set the tensions equal.

The upper thread is pinched between two sprung discs on its way to the needle; the lower thread is pinched under a leaf spring on the bobbin case. When the take-up lever pulls the stitch tight, each thread resists with its own tension, and the crossing is dragged toward whichever pulls harder.

With the tensions equal it settles in the middle of the cloth, where it cannot be seen and cannot be snagged, and each face of the seam shows a neat line of its own thread. The amount of thread a seam uses follows from the same picture: each stitch lays one stitch length along each surface and then goes down to the crossing and back.""",
 r"""仕上がった本縫いでは、上糸は布の上面に沿って、下糸は下面に沿って走り、針穴ごとに二本が交わります。布の厚さのどこで交わるかは、綱引きで決まります。

試す：一方の糸の張力を強くして、交わる点がその側へ動くのを見てください。次に、二つの張力を等しくしてください。

上糸は、針へ向かう途中で、ばねで押された二枚の皿に挟まれています。下糸は、ボビンケースの板ばねの下に挟まれています。天びんが縫い目を引き締めるとき、それぞれの糸は自分の張力で抵抗し、交わる点は、より強く引く側へ引き寄せられます。

張力が等しければ、布の中央に落ち着きます。そこでは、見えることも、引っ掛かることもなく、縫い目のそれぞれの面には、その面の糸だけの整った線が現れます。縫い目が使う糸の量も、同じ図から分かります。1 針ごとに、それぞれの面に 1 針分の長さが置かれ、さらに、交わる点まで下りて戻る分が加わります。""",
 [('Upper thread in a stitch','1 針の上糸',r"\ell_{\rm top}=L_s+2t\,x"),
  ('Lower thread in a stitch','1 針の下糸',r"\ell_{\rm bobbin}=L_s+2t\,(1-x)"),
  ('Thread per length of seam','縫い目あたりの糸',r"\frac{\ell_{\rm top}+\ell_{\rm bobbin}}{L_s}=2+\frac{2t}{L_s}")],
 r'With stitches 2.5 mm long in cloth 1 mm thick and the crossing in the middle, each stitch uses \(2.5+2\times1\times0.5=3.5\) mm of each thread. A meter of seam has 400 stitches and takes \(7.0/2.5=2.8\) m of thread, 1.4 m from the spool and 1.4 m from the bobbin. Shorten the stitch to 1.5 mm and a meter of seam takes 3.3 m.',
 r'1 針の長さが 2.5 mm、布の厚さが 1 mm で、交わる点が中央にあるとき、1 針ごとに、それぞれの糸を \(2.5+2\times1\times0.5=3.5\) mm 使います。縫い目 1 m には 400 針あり、\(7.0/2.5=2.8\) m の糸を使います。糸巻きから 1.4 m、ボビンから 1.4 m です。1 針を 1.5 mm に短くすると、縫い目 1 m に 3.3 m を使います。',
 r'The position of the crossing is a simple function of the ratio of the two tensions, chosen to sit in the middle when they are equal and to reach a surface when one is twice the other. The threads are drawn as straight lines and the cloth as incompressible; in practice the cloth is squeezed at each stitch and stretchy fabrics need the balance set by trial.',
 r'交わる点の位置は、二つの張力の比の単純な関数とし、張力が等しいときに中央に、一方が他方の 2 倍のときに表面に達するようにしています。糸は直線として描き、布は縮まないとしています。実際には、布は 1 針ごとに押しつぶされ、伸びる布では、試し縫いでつり合いを決める必要があります。',
 r'A seam shows tiny loops of the upper thread on the underside. Which tension should be changed, and which way?',r'縫い目の裏側に、上糸の小さな輪が見えています。どちらの張力を、どちらへ変えるべきですか。',
 r'The upper thread is being pulled through to the bottom, so the lower thread is winning. Tighten the upper tension, which is the one with a dial, until the crossing is drawn back into the middle of the cloth.',
 r'上糸が下まで引き出されているので、下糸のほうが勝っています。ダイヤルで調整できる上糸の張力を強め、交わる点が布の中央に戻るまで引き戻します。',
 [p('tu','Upper thread tension (N)','上糸の張力（N）',0.2,3,0.05,1),p('tb','Lower thread tension (N)','下糸の張力（N）',0.2,2,0.05,1),p('ls','Stitch length (mm)','1 針の長さ（mm）',1,6,0.1,2.5),p('t','Thickness of the cloth (mm)','布の厚さ（mm）',0.3,4,0.1,1)]),
L('needle-speed','3. Speed','3. 速さ',
 r"""The stitching rate is the speed of the main shaft: one turn, one stitch. Everything on the machine is driven from that shaft by cranks, cams and gears, so that the needle, hook, take-up and feed can never fall out of step.

Try: Double the stitches a minute and compare what happens to the needle’s speed and to its acceleration.

The needle bar is the end of a slider-crank. Its speed is greatest near mid-stroke, where the crank is at right angles to it, and its acceleration is greatest at the two ends, where it must be stopped and thrown back. That acceleration is the crank radius times the square of the shaft speed, increased a little at one end and reduced at the other by the shortness of the connecting rod.

Doubling the stitching rate doubles the needle’s speed and quadruples the forces on its drive. Meanwhile the thread is working harder than it looks: each stitch draws tens of millimeters through the needle’s eye and takes nearly all of it back.""",
 r"""毎分の針数は、主軸の回転数です。1 回転で 1 針です。ミシンのすべての部分は、クランク、カム、歯車によって、その軸から駆動されます。そのため、針、釜、天びん、送りの歩調がずれることはありません。

試す：毎分の針数を 2 倍にして、針の速さと加速度がそれぞれどう変わるかを比べてください。

針棒は、スライダークランク機構の端にあります。その速さは、クランクが針棒に直角になる行程の中ほどで最大になり、加速度は、止めて折り返さなければならない両端で最大になります。その加速度は、クランクの半径に、軸の角速度の 2 乗を掛けたもので、連接棒が短いために、一方の端で少し大きく、もう一方の端で少し小さくなります。

針数を 2 倍にすると、針の速さは 2 倍、駆動部にかかる力は 4 倍になります。その間、糸は、見た目以上に激しく動いています。1 針ごとに、数十ミリメートルの糸が針穴を通って引き出され、そのほぼすべてが引き戻されます。""",
 [('Position of the needle','針の位置',r"x=r\cos\theta+\sqrt{l^{2}-r^{2}\sin^{2}\theta}"),
  ('Greatest speed','最大の速さ',r"v_{\max}\approx r\omega"),
  ('Greatest acceleration','最大の加速度',r"a_{\max}\approx r\omega^{2}\left(1+\frac{r}{l}\right)")],
 r'At 800 stitches a minute the shaft turns at 83.8 rad/s. With a stroke of 30 mm, so a crank of 15 mm, and a 45 mm rod, the needle reaches 1.33 m/s and its greatest acceleration is \(0.015\times83.8^{2}\times1.33=140\) m/s², 14 \(g\). At 5000 stitches a minute the speed is 8.3 m/s and the acceleration 560 \(g\). With 2.5 mm stitches the seam advances at 2 m/min and 12.5 m/min. If each stitch draws 60 mm of thread through the eye and back, and lays down 3.5 mm, a given piece passes through the eye 34 times.',
 r'毎分 800 針のとき、主軸は 83.8 rad/s で回ります。行程 30 mm、つまりクランク 15 mm、連接棒 45 mm のとき、針は 1.33 m/s に達し、最大加速度は \(0.015\times83.8^{2}\times1.33=140\) m/s²、つまり 14 \(g\) です。毎分 5000 針では、速さは 8.3 m/s、加速度は 560 \(g\) です。1 針 2.5 mm のとき、縫い目は毎分 2 m と 12.5 m 進みます。1 針ごとに 60 mm の糸が針穴を通って引き出されて戻り、3.5 mm が縫い込まれるとすると、糸のある部分は、針穴を 34 回通ります。',
 r'The needle bar is an ideal slider-crank with a 45 mm rod, and the loop is taken as a fixed 60 mm of thread in 1 mm cloth. Heating of the needle by friction with the cloth, which limits the speed of industrial machines on synthetic fabrics, and the stretch of the thread are not modeled.',
 r'針棒は、連接棒 45 mm の理想的なスライダークランク機構とし、輪は、厚さ 1 mm の布で、一定の 60 mm の糸としています。布との摩擦による針の発熱は、化学繊維の布で工業用ミシンの速さを制限しますが、扱っていません。糸の伸びも扱っていません。',
 r'Why does sewing thread need to be smoother and stronger than its job of holding cloth together would suggest?',r'縫い糸には、布を留めるという役目から想像されるより、滑らかさと強さが必要です。なぜですか。',
 r'Before it becomes part of the seam, each length of thread is dragged back and forth through the needle’s eye and round the hook dozens of times at several meters a second. It has to survive that abrasion and the jerk of every stitch without fraying or breaking.',
 r'縫い目の一部になる前に、糸のそれぞれの部分は、毎秒数メートルの速さで、針穴と釜の周りを何十回も行き来させられます。糸は、その摩耗と、1 針ごとの急な引きに、ほつれたり切れたりせずに耐えなければなりません。',
 [p('spm','Stitches a minute','毎分の針数',100,6000,100,800),p('stroke','Stroke of the needle (mm)','針の行程（mm）',24,40,1,30),p('ls','Stitch length (mm)','1 針の長さ（mm）',1,6,0.1,2.5)])])
