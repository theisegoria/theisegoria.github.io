# Addition by hand: tower cranes (exec'd by build.py). Lab 1 is 3D.
add_expansion('tower-cranes','Tower cranes: counterweights, load charts and a swinging hook','タワークレーン：カウンターウェイト、定格荷重表、揺れるフック','A tower crane lifts tonnes sixty meters from its mast by balancing moments, with a counterweight sized for half the largest load, a load chart that is a curve of constant moment, a hook that swings as a pendulum whenever the trolley changes speed, and a slender lattice mast whose chords carry the weight above them and the bending of load and wind.','タワークレーンは、モーメントのつり合いによって、マストから 60 m 離れた所で何トンもの荷を持ち上げます。カウンターウェイトは最大の荷の半分に合わせて選ばれ、定格荷重表はモーメント一定の曲線で、フックはトロリーが速度を変えるたびに振り子として揺れ、細いラチスのマストの主柱は、上にある重さと、荷と風による曲げを支えます。','engineering','Moments and static equilibrium, the simple pendulum, linear superposition, axial and bending stress','モーメントと静的なつり合い、単振り子、線形の重ね合わせ、軸方向の応力と曲げ応力','W. Singhose, J. Lawrence, K. Sorensen and D. Kim · Applications and Educational Uses of Crane Oscillation Control, FME Transactions 34 (2006) 175–183','https://simlab.mas.bg.ac.rs/_media/istrazivanje/fme/vol34/4/1._singhose_175-183.pdf',[
L('crane-load-chart','1. Counterweight and load chart','1. カウンターウェイトと定格荷重表',
 r"""A tower crane is a balance beam on a post. Everything on the slewing part makes a moment about the mast: the load, hook block and trolley at the working radius \(r\), the jib’s own weight in front, and behind it the counter-jib and its concrete counterweight. The mast has to resist whatever is left over, and it can do so equally well in either direction.

Try: Drag the trolley and the load around the chart and add or remove counterweight blocks.

That is the key to sizing the counterweight. It cannot balance the load, because the load comes and goes; instead it is chosen so that the worst forward moment, the largest load at full moment, and the worst backward moment, an empty hook pulled in, are equal and opposite. The counterweight then balances the jib plus half the largest load moment.

The load chart follows from the same sum. With the counterweight fixed, the forward moment of load, hook block and trolley may not exceed a rated value \(M_r\), so the heaviest load falls off as \(M_r/r\) minus the hook block and trolley, a hyperbola, until near the mast the hoist’s own limit takes over. A moment limiter in the jib enforces the chart: it will not let the trolley move out or the hoist lift past it.""",
 r"""タワークレーンは、柱の上のてんびんです。旋回する部分のすべてが、マストのまわりにモーメントをつくります。作業半径 \(r\) にある荷、フックブロック、トロリー、前方にあるジブ自身の重さ、そして後方のカウンタージブとコンクリートのカウンターウェイトです。マストは残ったモーメントに耐えなければならず、どちら向きにも同じように耐えられます。

試す：トロリーと荷を表のあちこちにドラッグし、カウンターウェイトのブロックを増減してください。

これがカウンターウェイトの大きさを決める鍵です。荷は来たり去ったりするので、カウンターウェイトは荷とつり合わせることはできません。代わりに、前向きの最悪のモーメント（最大モーメントでの最大の荷）と、後ろ向きの最悪のモーメント（内側に寄せた空のフック）が、大きさが等しく向きが逆になるように選びます。するとカウンターウェイトは、ジブと最大の荷のモーメントの半分とつり合います。

定格荷重表も同じ和から決まります。カウンターウェイトが決まっていれば、荷、フックブロック、トロリーの前向きのモーメントは定格値 \(M_r\) を超えてはならないので、最大の荷は \(M_r/r\) からフックブロックとトロリーの分を引いた双曲線で減っていき、マストの近くでは巻上げ装置自身の限度に代わります。ジブの中のモーメントリミッターがこの表を守らせ、それを超えてトロリーを外に出したり巻き上げたりさせません。""",
 [('Moment on the mast','マストのモーメント',r"\begin{aligned}M_{\rm net}={}&(m+m_h)\,r+m_jx_j\\&{}-m_{cj}x_{cj}-m_{cw}x_{cw}\end{aligned}"),
  ('Load chart','定格荷重表',r"m_{\max}(r)=\min\!\left(8\ \mathrm t,\ \frac{M_r}{r}-m_h\right)"),
  ('Size of the counterweight','カウンターウェイトの大きさ',r"\begin{aligned}m_{cw}x_{cw}={}&m_jx_j-m_{cj}x_{cj}\\&{}+\tfrac12\left(M_r+m_hr_{\min}\right)\end{aligned}")],
 r'The crane has a 9 t jib with its center of mass 27 m out (243 t m), a 6 t counter-jib centered 7 m back (42 t m), a 0.85 t hook block and trolley, and a rated moment of 177 t m. Balancing a full chart (\(+177\) t m) against an empty hook at 2.5 m (\(+2.1\) t m) asks for \(m_{cw}x_{cw}=243-42+\tfrac12(177+2.1)=290.6\) t m, or 23.2 t at 12.5 m. With 23 t, 6 t of bricks at 20 m give \(6.85\times20+243-42-287.5=50.5\) t m, 495 kN m on the mast. The chart allows \(177/20-0.85=8.0\) t there but only \(177/30-0.85=5.05\) t at 30 m, so the limiter would stop this load at \(177/6.85=25.8\) m. At full chart the mast carries \(+888\) kN m, with an empty hook \(-828\) kN m.',
 r'このクレーンは、重心が 27 m 先にある 9 t のジブ（243 t m）、重心が 7 m 後ろにある 6 t のカウンタージブ（42 t m）、0.85 t のフックブロックとトロリーをもち、定格モーメントは 177 t m です。満載の表（\(+177\) t m）と 2.5 m にある空のフック（\(+2.1\) t m）をつり合わせるには \(m_{cw}x_{cw}=243-42+\tfrac12(177+2.1)=290.6\) t m、つまり 12.5 m の位置に 23.2 t が必要です。23 t のとき、20 m にある 6 t のれんがは \(6.85\times20+243-42-287.5=50.5\) t m、つまりマストに 495 kN m を与えます。表はそこで \(177/20-0.85=8.0\) t まで認めますが、30 m では \(177/30-0.85=5.05\) t だけなので、リミッターはこの荷を \(177/6.85=25.8\) m で止めます。満載の表の上ではマストは \(+888\) kN m、空のフックでは \(-828\) kN m を受けます。',
 r'The crane is a generic 60 m flat-top design, not a particular model; masses, lever arms and the 1000 kN m allowance are representative. Real load charts also step down near the tip and differ with the reeving (two falls or four). Moments here are static: slewing, trolley acceleration, wind and the swing of the load all add to them.',
 r'クレーンは特定の機種ではない一般的な 60 m のフラットトップ型の設計で、質量、てこの腕、1000 kN m の許容値は代表的な値です。実際の定格荷重表は先端付近でさらに下がり、掛け数（2 本掛けか 4 本掛けか）によっても変わります。ここでのモーメントは静的な値で、旋回、トロリーの加速、風、荷の揺れがそれに加わります。',
 'Why is the counterweight not chosen to balance the heaviest load?','なぜカウンターウェイトは最も重い荷とつり合うように選ばないのですか？',
 r'Because the hook is often empty. A counterweight that balanced the full load moment would leave the empty crane leaning backwards with that whole moment; balancing half of it halves the worst bending in either direction.',
 r'フックは空のことが多いからです。最大の荷のモーメントとつり合うカウンターウェイトでは、空のクレーンがそのモーメント全体で後ろに傾くことになります。半分とつり合わせると、どちら向きでも最悪の曲げが半分になります。',
 [p('sl','Slew angle (°)','旋回角（°）',-180,180,1,10),p('r',r'Trolley radius \(r\) (m)',r'トロリーの作業半径 \(r\)（m）',2.5,60,0.5,20),p('m',r'Load \(m\) (t)',r'荷 \(m\)（t）',0,8,0.1,6),p('h','Hook height (m)','フックの高さ（m）',4,40,0.5,14),p('cw',r'Counterweight \(m_{cw}\) (t)',r'カウンターウェイト \(m_{cw}\)（t）',10,30,0.5,23)]),
L('crane-hook-swing','2. The hook as a pendulum','2. 振り子としてのフック',
 r"""The load hangs from the trolley on ropes of length \(\ell\), so it is a pendulum with period \(T=2\pi\sqrt{\ell/g}\), about 11 s on 30 m of rope. When the trolley accelerates at \(a\) the pendulum’s point of support accelerates with it, and in the trolley’s frame the load feels a sideways force \(-ma\): the swing obeys \(\ddot\theta+\omega^2\theta=-a/\ell\), with \(\omega=2\pi/T\).

Try: Compare the two moves and drag the hook to change the rope length.

A ramp to speed \(v\) over a time \(t_a\) leaves the load swinging with amplitude \(\theta=(2v/gt_a)\,|\sin(\omega t_a/2)|\). The mass of the load cancels out completely. The swing vanishes only if the ramp lasts a whole number of periods, which is far too slow.

Input shaping does better by exploiting linearity: send half the command now and the other half exactly half a period later. The first half starts a swing; the second starts an identical swing half a cycle behind, and the two cancel the moment the second begins. This zero-vibration shaper costs only \(T/2\) of extra time, and it works on every speed change of any move.""",
 r"""荷は長さ \(\ell\) のロープでトロリーから吊られているので、周期 \(T=2\pi\sqrt{\ell/g}\) の振り子です。ロープが 30 m なら約 11 s です。トロリーが加速度 \(a\) で加速すると、振り子の支点も一緒に加速し、トロリーから見ると荷には横向きの力 \(-ma\) がはたらきます。揺れは \(\ddot\theta+\omega^2\theta=-a/\ell\)（\(\omega=2\pi/T\)）に従います。

試す：二つの動かし方を比べ、フックをドラッグしてロープの長さを変えてください。

時間 \(t_a\) かけて速度 \(v\) まで加速すると、荷は振幅 \(\theta=(2v/gt_a)\,|\sin(\omega t_a/2)|\) で揺れ続けます。荷の質量は完全に消えます。揺れが 0 になるのは、加速が周期のちょうど整数倍続く場合だけで、それではあまりに遅すぎます。

入力整形は線形性を利用して、もっとうまくやります。指令の半分を今送り、残りの半分をちょうど半周期後に送るのです。前半が揺れを始め、後半が半周期遅れて同じ揺れを始め、後半が始まった瞬間に二つは打ち消し合います。このゼロ振動整形にかかる余分な時間は \(T/2\) だけで、どんな移動のどの速度変化にも使えます。""",
 [('Swing of the load','荷の揺れ',r"\ddot\theta+\frac{g}{\ell}\,\theta=-\frac{a(t)}{\ell}"),
  ('Period','周期',r"T=2\pi\sqrt{\frac{\ell}{g}}"),
  ('Swing that remains','残る揺れ',r"\theta_{\rm res}=\frac{2v}{g\,t_a}\left|\sin\frac{\omega t_a}{2}\right|"),
  ('Shaped command','整形した指令',r"a_{\rm shaped}(t)=\tfrac12a(t)+\tfrac12a\!\left(t-\tfrac T2\right)")],
 r'With 30 m of rope the period is \(2\pi\sqrt{30/9.81}=10.99\) s. The trolley carries the load 20 m, ramping to 1.0 m/s over 4 s. One ramp alone leaves \(\theta=(2\times1.0/(9.81\times4))\,|\sin(0.5718\times4/2)|=0.0464\) rad, a swing of 1.39 m at the hook; after the whole move, with the stopping ramp adding its own swing out of phase, 1.49 m remains, and during the move the hook strays 1.71 m from under the trolley. Shaped, each ramp is split into two half-ramps 5.49 s apart: the move takes 29.5 s instead of 24.0 s, the hook strays at most 0.70 m, and the residual swing is half a millimeter.',
 r'ロープが 30 m なら、周期は \(2\pi\sqrt{30/9.81}=10.99\) s です。トロリーは荷を 20 m 運び、4 s かけて 1.0 m/s まで加速します。加速 1 回だけで \(\theta=(2\times1.0/(9.81\times4))\,|\sin(0.5718\times4/2)|=0.0464\) rad、フックで 1.39 m の揺れが残ります。移動全体では、止まるための減速が位相のずれた揺れを加え、1.49 m が残り、移動中にフックはトロリーの真下から 1.71 m までずれます。入力整形すると、それぞれの加速が 5.49 s 離れた 2 つの半分に分かれます。移動は 24.0 s ではなく 29.5 s かかりますが、フックのずれは最大 0.70 m で、残留揺れは 0.5 mm です。',
 r'The pendulum is linear and undamped, with a rigid rope of fixed length and a point load; the trolley follows its speed command exactly. A real load also twists and swings as a double pendulum when the hook block and the load are far apart, and a shaper designed for one rope length loses some of its effect if the length changes during the move.',
 r'振り子は線形で減衰がなく、ロープは長さが一定の剛体、荷は質点としています。トロリーは速度の指令に正確に従うとしています。実際の荷はねじれもし、フックブロックと荷が離れていると二重振り子として揺れます。一つのロープの長さに合わせた整形は、移動中に長さが変わると効果が一部失われます。',
 'Why does the mass of the load not appear in the swing?','荷の質量が揺れに現れないのはなぜですか？',
 r'Gravity and the inertial force of the trolley’s acceleration are both proportional to the mass, so it divides out of the equation of motion, just as a pendulum’s period does not depend on its bob.',
 r'重力も、トロリーの加速による慣性力も、どちらも質量に比例するので、運動方程式から質量が消えます。振り子の周期がおもりによらないのと同じです。',
 [p('L',r'Rope length \(\ell\) (m)',r'ロープの長さ \(\ell\)（m）',5,60,1,30),p('v',r'Trolley speed \(v\) (m/s)',r'トロリーの速度 \(v\)（m/s）',0.2,1.5,0.05,1),p('ta',r'Ramp time \(t_a\) (s)',r'加速時間 \(t_a\)（s）',0.5,8,0.1,4),c('zv','Move','動かし方',0,1,1,1,[['Unshaped','整形なし'],['Zero-vibration shaped','ゼロ振動整形']])]),
L('crane-mast','3. Why the mast stands','3. マストはなぜ立っていられるのか',
 r"""The mast is a square lattice tower, 1.8 m across, with a steel chord at each corner and diagonal bracing between them. At any height \(z\) it carries two things: the weight \(W\) of everything above, shared equally by the four chords, and bending, which the section resists as a couple: a moment \(M\) compresses the two chords on one side and stretches the two opposite, each by \(M/2a\) with \(a=1.8\) m. When the jib stands broadside to the wind, the crane bends the mast along the jib and the wind bends it across, so one corner takes both in full, and for that corner \(M\) is the sum of the two.

Try: Drag the section up and down and compare the two cases in a gale.

The bracing keeps each chord short between nodes, so a chord buckles only over one 1.8 m bay. The moment comes from the crane itself, between about \(-830\) and \(+890\) kN m here, and from wind. Wind pressure grows with the square of speed, \(q=\tfrac12\rho U^2\), and the wind speed grows with height, so the jib, the counterweight and the load at the top dominate. Each bit of wind force contributes its force times its height above the section, so the moment grows faster than linearly towards the base.

In service, cranes stop at around 20 m/s at the jib. Out of service the slew brake is released and the whole upper works turn downwind like a weathervane, presenting the jib end on and turning the wind against the empty crane’s backward lean.""",
 r"""マストは幅 1.8 m の正方形のラチス塔で、四隅に鋼の主柱があり、その間を斜材がつないでいます。どの高さ \(z\) でも、マストは二つのものを支えます。一つは上にあるすべての重さ \(W\) で、4 本の主柱が均等に分担します。もう一つは曲げで、断面はこれを偶力として受けます。モーメント \(M\) は、片側の 2 本の主柱を圧縮し、反対側の 2 本を引っ張ります。それぞれ \(M/2a\)（\(a=1.8\) m）だけです。ジブが風に対して横向きのとき、クレーン自身はマストをジブの方向に、風はそれと直角の方向に曲げるので、一つの角の主柱が両方をそのまま受けます。その主柱では、\(M\) は二つのモーメントの和です。

試す：断面を上下にドラッグし、強風のときの二つの場合を比べてください。

斜材は節点の間の主柱を短く保つので、主柱は 1.8 m の一区間だけで座屈を考えればよくなります。モーメントは、クレーン自身（ここでは約 \(-830\) から \(+890\) kN m）と風から来ます。風圧は速度の 2 乗で増え、\(q=\tfrac12\rho U^2\) です。風速は高さとともに増すので、頂部にあるジブ、カウンターウェイト、荷が支配的になります。風の力のそれぞれが、その力と断面からの高さの積だけモーメントに加わるので、モーメントは根元に向かって 1 次より速く増えます。

作業中のクレーンは、ジブ高さで約 20 m/s になると作業を止めます。休止中は旋回ブレーキを解放し、上部全体が風見鶏のように風下を向いて、ジブを端から風に向け、風を空のクレーンの後ろへの傾きに逆らわせます。""",
 [('Force in a chord','主柱の力',r"F_{\rm chord}=\frac{W(z)}{4}\pm\frac{M(z)}{2a}"),
  ('Bending moment','曲げモーメント',r"\begin{aligned}M(z)={}&M_c+F_{\rm top}\,(z_{\rm top}-z)\\&{}+\int_z^H q(\zeta)\,C_f\,a_m\,(\zeta-z)\,d\zeta\end{aligned}"),
  ('Wind pressure','風圧',r"q=\tfrac12\rho U^2"),
  ('Wind speed with height','高さによる風速',r"U(z)=U_H\left(\frac zH\right)^{0.14}")],
 r'Take a 40 m mast with the jib broadside to a 20 m/s wind and the crane’s own moment at \(+500\) kN m. The pressure at the jib is \(\tfrac12\times1.25\times20.2^2=254\) Pa; on 52 m² of solid area at the top with a force coefficient of 1.6 it gives 21.2 kN, and the mast itself adds 7.8 kN. At the base the wind moment is 1073 kN m, more than the crane’s own, and at the worst corner the two add up to 1573 kN m. The weight above is 644 kN. The most compressed chord then carries \(644/4+1573/3.6=598\) kN, 136 MPa in its 44 cm² section, while the chord at the opposite corner is in tension at 276 kN. In a 45 m/s storm with the jib locked broadside, that chord would need 1809 kN, past its 1562 kN yield load; weathervaning, the same storm gives 502 kN.',
 r'高さ 40 m のマストで、ジブが 20 m/s の風に対して横向きで、クレーン自身のモーメントが \(+500\) kN m の場合を考えます。ジブ高さの風圧は \(\tfrac12\times1.25\times20.2^2=254\) Pa です。頂部の 52 m² の充実面積に、風力係数 1.6 で 21.2 kN の力がかかり、マスト自身に 7.8 kN が加わります。根元での風のモーメントは 1073 kN m で、クレーン自身のモーメントより大きく、最も厳しい角では二つの和が 1573 kN m になります。上にある重さは 644 kN です。すると最も圧縮される主柱は \(644/4+1573/3.6=598\) kN を受け、44 cm² の断面で 136 MPa です。一方、反対の角の主柱は 276 kN の引張になります。ジブを横向きに固定したまま 45 m/s の嵐に遭うと、その主柱には 1809 kN が必要で、降伏荷重 1562 kN を超えます。風見鶏のように回れば、同じ嵐でも 502 kN です。',
 r'Wind is treated as steady, on a power-law profile, with representative solid areas (52 m² broadside, 14 m² end on) and one force coefficient; real codes add gust factors, dynamic response and shielding. In service the wind is taken to add to the crane’s own moment, the worst case. The chord section, the 1.8 m bay and the yield stress of 355 MPa are representative, and the bracing members and the foundation are not checked.',
 r'風は定常とし、べき乗則の分布に従うとしています。充実面積は代表的な値（横向き 52 m²、端向き 14 m²）で、風力係数は一つです。実際の設計基準は、突風係数、動的応答、遮へいを加えます。作業中は、風がクレーン自身のモーメントに加わる最悪の場合を考えています。主柱の断面、1.8 m の区間、355 MPa の降伏応力は代表的な値で、斜材と基礎は検討していません。',
 'Why does the bending moment in the mast grow faster than linearly towards the base?','マストの曲げモーメントが根元に向かって 1 次より速く増えるのはなぜですか？',
 r'The moment at a section is the sum of every wind force above it times its height above the section. Going down, each existing force gains lever arm and more of the mast’s own area is added above the section, so the moment grows roughly with the square of the depth below the top, on top of the linear growth from the forces at the top.',
 r'ある断面でのモーメントは、その上にあるすべての風の力に、断面からの高さを掛けたものの和です。下へ行くと、すでにある力はどれもてこの腕が長くなり、さらにマスト自身の面積が断面の上に加わるので、頂部の力による 1 次の増え方に加えて、頂部からの深さのほぼ 2 乗で増えます。',
 [p('U',r'Wind speed at the jib \(U_H\) (m/s)',r'ジブ高さの風速 \(U_H\)（m/s）',0,45,0.5,20),p('H',r'Mast height \(H\) (m)',r'マストの高さ \(H\)（m）',20,60,1,40),p('Mc',r'Crane moment \(M_c\) (kN m)',r'クレーンのモーメント \(M_c\)（kN m）',-1000,1000,10,500),c('mode','Condition','状態',0,1,1,0,[['In service, jib broadside','作業中、ジブは横向き'],['Out of service, weathervaning','休止中、風見鶏']]),p('z',r'Section height \(z\) (m)',r'断面の高さ \(z\)（m）',0,59.5,0.5,0)])])
