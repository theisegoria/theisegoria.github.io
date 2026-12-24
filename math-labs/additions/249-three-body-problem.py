# Addition by hand: the three-body problem (exec'd by build.py). All three labs are 3D.
add_expansion('three-body-problem','The three-body problem: Lagrange points and the way between worlds','三体問題：ラグランジュ点と世界をつなぐ道',r"""Two bodies that attract each other follow ellipses, and Newton could say where they will be at any time. Add a third body and the simple answer is gone. Henri Poincaré showed around 1890 that the general problem has no solution of that kind, and in the attempt he met what we now call chaos.

Much can still be said when the third body is so light that it does not disturb the other two. A spacecraft near the Earth and the Moon and an asteroid near the Sun and Jupiter are of this kind. Let the two heavy bodies circle each other, and watch from a platform that turns with them. In this frame they stand still, and the small body feels their attraction, the centrifugal push and the Coriolis force.

One quantity stays constant along every path, the Jacobi constant. It plays the part of energy, and it decides which regions a craft can reach. There are also exactly five places where a small body can stand still in the turning frame. Leonhard Euler found the three on the line through the bodies, and Joseph-Louis Lagrange found the two that make equilateral triangles with them.

These points are used. Telescopes work near the \(L_2\) point of the Sun and the Earth, a million and a half kilometers from here. Thousands of asteroids travel around \(L_4\) and \(L_5\) of the Sun and Jupiter. The passes at \(L_1\) and \(L_2\) are the gates through which a spacecraft can slip from one world to another with very little fuel.

The experiments flood the landscape of the effective potential to see which gates are open, release asteroids on a hilltop that turns out to hold them, and steer a craft through the door between the Earth and the Moon, then onto a halo orbit beyond the Moon.""",r"""互いに引き合う 2 つの天体は楕円を描き、ニュートンはそれらがいつどこにいるかを言い当てることができました。3 つ目の天体を加えると、この単純な答えは消えてしまいます。アンリ・ポアンカレは 1890 年ごろ、一般の問題にはそのような解がないことを示し、その過程で、いまカオスと呼ばれるものに出会いました。

それでも、3 つ目の天体がほかの 2 つに影響しないほど軽いときには、多くのことがわかります。地球と月の近くの探査機や、太陽と木星の近くの小惑星がその例です。重い 2 つの天体は互いのまわりを円を描いて回るとし、一緒に回る台の上からながめます。この座標系では 2 つの天体は静止し、小さな天体には、2 つの引力と遠心力、そしてコリオリの力がはたらきます。

どの軌道に沿っても一定に保たれる量が 1 つあり、ヤコビ定数といいます。エネルギーの役割を果たし、機体がどの領域へ行けるかを決めます。また、回る座標系の中で小さな天体が静止していられる場所は、ちょうど 5 つあります。2 つの天体を結ぶ線の上の 3 つはレオンハルト・オイラーが、2 つの天体と正三角形を作る 2 つはジョゼフ＝ルイ・ラグランジュが見つけました。

これらの点は実際に使われています。宇宙望遠鏡は、地球から 150 万キロ離れた、太陽と地球の \(L_2\) 点の近くで観測しています。太陽と木星の \(L_4\) と \(L_5\) のまわりには、何千もの小惑星がいます。\(L_1\) と \(L_2\) の峠は、探査機がごくわずかな燃料で 1 つの世界から別の世界へ抜けられる門です。

ここでの実験では、有効ポテンシャルの地形に水を満たしてどの門が開いているかを調べ、山頂に小惑星を放してそれが留まるようすを見て、探査機を地球と月の間の門に通し、さらに月の向こう側のハロー軌道に乗せます。""",'physics','Newton’s law of gravitation and circular orbits; rotating frames, the centrifugal and Coriolis forces; potential energy and conservation laws; simple differential equations','万有引力の法則と円軌道、回転座標系・遠心力・コリオリの力、位置エネルギーと保存則、簡単な微分方程式','W. S. Koon, M. W. Lo, J. E. Marsden and S. D. Ross · Dynamical Systems, the Three-Body Problem and Space Mission Design','https://ross.aoe.vt.edu/books/',[
L('tb-potential','1. Five places to park: the flooded landscape','1. 5 つの駐車場所：水に沈む地形',
 r"""In the turning frame, gravity and the centrifugal force both come from one function of position, the effective potential \(U\). Draw it as a landscape. There are two deep wells at the bodies, a high ridge around them, and beyond the ridge the ground falls away, because far out the centrifugal force wins.

Try: Drag the blue point in the section down, then slowly up, and watch the passes open one after another. Then drag the gold craft and let it go.

The Coriolis force pushes sideways to the motion, so it does no work, and \(\tfrac12v^2+U\) stays constant. Call its value \(E\). The Jacobi constant is \(C=-2E\), so a large \(C\) means little energy.

Now pour in water up to the height \(E\). A craft with that energy can be only where \(U\le E\), which is where there is water, and the depth below it is \(E-U=\tfrac12v^2\). At the shoreline its speed is zero. The dry land is not blocked by any wall; a craft would need more energy to climb there.

The landscape has three passes, all on the line through the bodies, and two hilltops. These are the five Lagrange points, where the ground is level and a body at rest in the turning frame can stay. As the water rises, \(L_1\) opens first and joins the two lakes. Next \(L_2\) opens beyond the light body, then \(L_3\) behind the heavy one. The hilltops \(L_4\) and \(L_5\) go under last.

An open pass only allows a crossing. Whether a given craft uses it depends on its path, which is often chaotic.""",
 r"""回る座標系では、引力と遠心力はどちらも、位置の 1 つの関数、有効ポテンシャル \(U\) から得られます。これを地形として描いてみましょう。2 つの天体のところに深い井戸があり、そのまわりを高い尾根が囲みます。尾根の外では地面がまた下がります。遠くでは遠心力が勝つからです。

試す：断面図の青い点を下へドラッグし、それからゆっくり上げて、峠が 1 つずつ開くのを見てください。次に金色の機体をドラッグして、放してみてください。

コリオリの力は運動の向きに対して横から押すので仕事をせず、\(\tfrac12v^2+U\) は一定に保たれます。この値を \(E\) とします。ヤコビ定数は \(C=-2E\) なので、\(C\) が大きいほどエネルギーは小さくなります。

ここで、高さ \(E\) まで水を注ぎます。このエネルギーの機体がいられるのは \(U\le E\) のところ、つまり水のあるところだけで、真下の水の深さは \(E-U=\tfrac12v^2\) です。水際では速さが 0 になります。乾いた土地に壁があるわけではなく、そこへ登るにはエネルギーが足りないのです。

この地形には、2 つの天体を結ぶ線の上に 3 つの峠があり、ほかに 2 つの山頂があります。これが 5 つのラグランジュ点で、地面が水平なので、回る座標系で静止した物体はそこにとどまれます。水位が上がると、まず \(L_1\) が開いて 2 つの湖がつながります。次に軽い天体の外側の \(L_2\)、それから重い天体の裏側の \(L_3\) が開きます。最後に山頂の \(L_4\) と \(L_5\) が沈みます。

峠が開いても、通れるようになるだけです。機体が実際に通るかどうかは軌道によって決まり、その軌道はしばしばカオス的です。""",
 [('Effective potential','有効ポテンシャル',r"U=-\frac{x^2+y^2}2-\frac{1-m}{r_1}-\frac{m}{r_2}"),
  ('Motion in the turning frame','回る座標系での運動',r"\begin{aligned}\ddot x&=\phantom{-}2\dot y-\partial U/\partial x\\\ddot y&=-2\dot x-\partial U/\partial y\end{aligned}"),
  ('Jacobi constant','ヤコビ定数',r"C=-2U-v^2=-2E"),
  ('Where a craft can be','機体がいられる場所',r"\tfrac12v^2=E-U\ge0"),
  ('Hilltops','山頂',r"\begin{aligned}(x,y)&=\left(\tfrac12-m,\ \pm\tfrac{\sqrt3}2\right)\\C&=3-m(1-m)\end{aligned}")],
 r"Lengths are measured in the distance of the two bodies, and masses as a fraction \(m\) of the total. For the Earth and the Moon \(m=0.01215\), and \(L_1\) lies at \(x=0.8369\), about \(58{,}000\) km from the Moon. The passes are at \(C=3.188\), \(3.172\) and \(3.012\), the hilltops at \(3-m(1-m)=2.988\).",
 r"長さは 2 つの天体の距離を単位とし、質量は全体に対する割合 \(m\) で測ります。地球と月では \(m=0.01215\) で、\(L_1\) は \(x=0.8369\)、月から約 \(58{,}000\) km のところにあります。峠は \(C=3.188\)、\(3.172\)、\(3.012\)、山頂は \(3-m(1-m)=2.988\) です。",
 r"The craft does not simply roll downhill in this landscape. The Coriolis force keeps turning it, which is why its path curls. The landscape tells you where it can be and how fast it is there, and nothing about its direction. The wells are really bottomless; here they are cut off.",
 r"この地形の上で、機体は単純に坂を転がり落ちるわけではありません。コリオリの力がいつも進路を曲げるので、航跡は渦を巻きます。地形からわかるのは、機体がどこにいられるか、そこでどれだけ速いかだけで、向きはわかりません。井戸には本当は底がありませんが、ここでは途中で切っています。",
 r"A craft drifts in the lake around the heavy body with \(C\) slightly larger than the value at \(L_1\). Can it ever reach the light body without using its engine?",
 r"機体が、\(L_1\) での値よりわずかに大きい \(C\) で、重い天体のまわりの湖にいます。エンジンを使わずに軽い天体へ行けることはありますか？",
 r"No. \(C\) cannot change without thrust, and with this \(C\) the pass at \(L_1\) is dry. The craft stays in its lake for ever, however complicated its path is.",
 r"ありません。推力がなければ \(C\) は変わらず、この \(C\) では \(L_1\) の峠は乾いています。軌道がどれほど複雑でも、機体はいつまでもその湖の中にとどまります。",
 [p('mu',r'Mass ratio \(m\)',r'質量比 \(m\)',0.02,0.5,0.01,0.1),p('C',r'Jacobi constant \(C\)',r'ヤコビ定数 \(C\)',2.8,4,0.01,3.3),p('px',r'Release at \(x\)',r'放つ位置 \(x\)',-1.7,1.7,0.05,-0.6),p('py',r'Release at \(y\)',r'放つ位置 \(y\)',-1.7,1.7,0.05,-0.4),p('th','Direction of release (°)','放つ向き（°）',0,360,5,15)]),
L('tb-trojans','2. Balancing on a hilltop: the Trojan asteroids','2. 山頂でのつり合い：トロヤ群小惑星',
 r"""The points \(L_4\) and \(L_5\) are hilltops of the effective potential. Anything placed on top of a hill should roll off. Yet Jupiter has carried thousands of asteroids around its two hilltops for billions of years.

Try: Release the asteroids and watch the swarm. Then switch the Coriolis force off, or raise the mass ratio past the critical value, and release them again.

The answer is the Coriolis force. As soon as an asteroid begins to slide, it is pushed at right angles to its motion. Its path bends until it runs around the hill instead of down it. The hill does not hold the asteroid, the turning does.

For small disturbances the motion \(e^{st}\) near \(L_4\) satisfies \(s^4+s^2+\tfrac{27}4m(1-m)=0\). When the last term is small, all four solutions are pure oscillations. One is fast, close to one orbit. The other is a slow swing around the summit, which takes 147 years for Jupiter. When \(27m(1-m)\) passes 1, the oscillations turn into growing spirals. That happens at \(m\approx0.0385\), a ratio of about 25 to 1.

Farther from the summit the paths become long, thin loops that follow the orbit, called tadpoles. An asteroid released at rest closer than about \(24^\circ\) to the light body has enough energy to cross the pass at \(L_3\). It visits the other hill and comes back: a horseshoe.

The hills stay put relative to the planet, so the whole swarm goes round the Sun together with Jupiter, \(60^\circ\) ahead and \(60^\circ\) behind.""",
 r"""\(L_4\) と \(L_5\) は、有効ポテンシャルの山頂です。山の上に置いたものは転がり落ちるはずです。ところが木星は、2 つの山頂のまわりに何千もの小惑星を、数十億年にわたって従えてきました。

試す：小惑星を放して、群れのようすを見てください。次に、コリオリの力を切るか、質量比を臨界値より大きくして、もう一度放してください。

答えはコリオリの力です。小惑星が滑り始めると、すぐに運動と直角の向きに押されます。進路は曲がり、坂を下る代わりに山を回るようになります。小惑星を引き止めているのは山ではなく、回転なのです。

小さな乱れに対する \(L_4\) の近くの運動 \(e^{st}\) は、\(s^4+s^2+\tfrac{27}4m(1-m)=0\) を満たします。最後の項が小さいとき、4 つの解はすべて純粋な振動です。1 つは速く、ほぼ公転と同じ周期です。もう 1 つは山頂のまわりのゆっくりした振動で、木星の場合は 147 年かかります。\(27m(1-m)\) が 1 を超えると、振動は大きくなっていくらせんに変わります。それが起こるのは \(m\approx0.0385\)、およそ 25 対 1 の比のときです。

山頂から離れると、軌道は公転軌道に沿った細長い輪になり、おたまじゃくし形と呼ばれます。軽い天体から約 \(24^\circ\) より近くで静かに放された小惑星は、\(L_3\) の峠を越えられるエネルギーをもつので、反対側の山まで行ってから戻ってきます。これが馬蹄形の軌道です。

山は惑星に対して動かないので、群れ全体が木星と一緒に、\(60^\circ\) 前と \(60^\circ\) 後ろを保ちながら太陽のまわりを回ります。""",
 [('Small motions near the hilltop','山頂の近くの小さな運動',r"s^4+s^2+\tfrac{27}4\,m(1-m)=0"),
  ('Condition for stability','安定の条件',r"27\,m(1-m)<1"),
  ('Critical mass ratio','臨界の質量比',r"m_c=\tfrac12\left(1-\sqrt{\tfrac{23}{27}}\right)\approx0.0385"),
  ('Slow swing, in orbits','ゆっくりした振動の周期（公転数）',r"\frac{T}{T_{\rm orbit}}\approx\sqrt{\frac{4}{27\,m}}"),
  ('Height along the orbit, small m','公転軌道に沿った高さ（m が小さいとき）',r"\frac{U}{m}=\cos\varphi-\frac{1}{2\sin(\varphi/2)}+\text{const}")],
 r"For the Sun and Jupiter \(m=9.54\times10^{-4}\), so \(27m(1-m)=0.026\), far below 1. The slow swing takes \(\sqrt{4/(27m)}\approx12.5\) orbits of Jupiter. With \(11.86\) years an orbit that is about \(148\) years, and the full equation gives \(147\). For the Earth and the Moon \(27m(1-m)=0.32\), so the Moon’s hilltops are stable too in this model, although the Sun disturbs them.",
 r"太陽と木星では \(m=9.54\times10^{-4}\) なので \(27m(1-m)=0.026\) で、1 よりずっと小さい値です。ゆっくりした振動の周期は、木星の公転 \(\sqrt{4/(27m)}\approx12.5\) 回分です。公転周期は \(11.86\) 年なので約 \(148\) 年となり、もとの方程式では \(147\) 年です。地球と月では \(27m(1-m)=0.32\) で、このモデルでは月の山頂も安定ですが、実際には太陽がそれを乱します。",
 r"The summit is a maximum of the effective potential, so energy alone cannot explain the stability, and friction would destroy it: a body that slowly loses energy spirals off the hill. The figure stretches distances from the orbit so that the ridge looks equally wide for every mass ratio. Real tadpoles are far thinner.",
 r"山頂は有効ポテンシャルの極大なので、安定性をエネルギーだけで説明することはできません。摩擦があると安定性は失われ、エネルギーを少しずつ失う物体は、らせんを描いて山を下ります。図では、どの質量比でも尾根が同じ幅に見えるように、公転軌道からのずれを引き伸ばしています。本物のおたまじゃくし形の軌道は、ずっと細いものです。",
 'Two stars of equal mass circle each other. Could a planet share their orbit, 60 degrees from each star?',
 '質量の等しい 2 つの恒星が互いのまわりを回っています。惑星が、どちらの星からも 60 度離れて、2 つの星と一緒に回ることはできますか？',
 r"Not for long. With \(m=0.5\), \(27m(1-m)=6.75\), far above 1. The point \(L_4\) still exists, but the smallest disturbance grows and the planet leaves. One star must have at least about 25 times the mass of the other.",
 r"長くは続きません。\(m=0.5\) では \(27m(1-m)=6.75\) で、1 をはるかに超えます。\(L_4\) という点は存在しますが、ごく小さな乱れも大きくなり、惑星は離れていきます。一方の星が、もう一方の約 25 倍以上の質量をもつ必要があります。",
 [p('lm',r'Mass ratio, \(\log_{10}m\) (Jupiter: −3.02)',r'質量比 \(\log_{10}m\)（木星は −3.02）',-4,-1.2,0.02,-3.02),p('phi','Gold asteroid: angle ahead (°)','金色の小惑星：先行する角度（°）',12,175,1,38),c('cor','Coriolis force','コリオリの力',0,1,1,0,[['On','あり'],['Off','なし']])]),
L('tb-gateways','3. The door to the Moon, and halo orbits','3. 月への門とハロー軌道',
 r"""A spacecraft circles far out around the Earth. Its Jacobi constant is just below the value at \(L_1\), so the door toward the Moon stands open by a crack. It may loop for months before it happens to come through, and then the Moon takes hold of it, for a while.

Try: Drag the gold bead across the door and compare the paths. Then set the door opening below zero. Switch to the halo orbit and move along its family.

A direct flight to the Moon takes a few days and needs a strong burn to stop there. The slow road takes weeks or months, and the craft arrives with almost no speed to lose. In 2004 the European probe SMART-1 reached the Moon with a small ion engine, a little over a year after its launch, by raising its orbit until it slipped through this very door.

Which paths go through? Near \(L_1\) there is a small unstable periodic orbit in the doorway. The paths that wind onto it form the surface of a tube. A craft inside the tube is carried through, and a craft outside it is turned back. Tubes from different doors can cross, and mission planners follow them from one world to the next.

If the motion leaves the plane, there are orbits that loop around a Lagrange point in space. At first sight these halo orbits seem to circle nothing. Seen from the Earth, a halo orbit around \(L_2\) rings the Moon, so a relay there keeps both the Earth and the far side in view.

As the family goes on, the loops tilt, shrink toward the Moon and stand almost upright. One of these, with a period near \(6.5\) days, was chosen for a lunar station.""",
 r"""探査機が、地球から遠く離れたところを回っています。ヤコビ定数は \(L_1\) での値をわずかに下回っていて、月へ向かう門が少しだけ開いています。何か月も回った末に、たまたま門を通り抜けることがあり、そのあとしばらくは月に捕らえられます。

試す：金色の玉をドラッグして門の中で動かし、軌道を比べてください。次に、門の開きを 0 より小さくしてみてください。ハロー軌道に切り替えて、系列に沿って動かすこともできます。

月へまっすぐ飛べば数日で着きますが、そこで止まるには強い逆噴射が必要です。ゆっくりした道は数週間から数か月かかりますが、着いたときに落とすべき速さはほとんどありません。2004 年、ヨーロッパの探査機 SMART-1 は小さなイオンエンジンで軌道を広げ続け、打ち上げから 1 年あまり後に、まさにこの門を通り抜けて月に到達しました。

どの軌道が通り抜けるのでしょうか。\(L_1\) の近くの戸口には、小さくて不安定な周期軌道があります。そこへ巻きついていく軌道の全体は、管の表面を作ります。管の内側の探査機は門の向こうへ運ばれ、外側の探査機は押し戻されます。別々の門から伸びる管が交わることもあり、軌道の設計者はそれをたどって世界から世界へ渡ります。

運動が平面から離れると、ラグランジュ点のまわりを立体的に回る軌道があります。このハロー軌道は、一見すると何もないところを回っているようです。地球から見ると \(L_2\) のハロー軌道は月を取り囲むので、そこに置いた中継機からは、地球と月の裏側の両方が見えます。

系列を進むと、輪は傾き、月に近づいて縮み、ほとんど直立します。そのうち周期が約 \(6.5\) 日のものが、月の周回拠点のために選ばれました。""",
 [('The door is open when','門が開く条件',r"C<C(L_1)=3.1883"),
  ('Edge of the door','門の縁',r"-2\,U(x_{L_1},y)=C"),
  ('Speed in the doorway','門での速さ',r"v^2=-2\,U(x_{L_1},y)-C"),
  ('Halo orbit','ハロー軌道',r"\begin{aligned}\mathbf r(t+T)&=\mathbf r(t)\\z&\not\equiv0\end{aligned}"),
  ('Motion out of the plane','面から離れる運動',r"\ddot z=-\left(\frac{1-m}{r_1^3}+\frac{m}{r_2^3}\right)z")],
 r"Set the door opening to \(C(L_1)-C=0.012\). The doorway is then about \(43{,}000\) km wide, eleven percent of the distance to the Moon. In the middle the craft moves at \(v=\sqrt{0.012}\approx0.11\) units. One unit is the orbital speed of the Moon relative to the Earth, about \(1.02\) km/s, so it drifts through at some \(110\) meters per second.",
 r"門の開きを \(C(L_1)-C=0.012\) とします。戸口の幅は約 \(43{,}000\) km、地球と月の距離の 11 パーセントです。中央での速さは \(v=\sqrt{0.012}\approx0.11\) です。速さの単位は、地球に対する月の公転速度、約 \(1.02\) km/s なので、探査機は毎秒およそ \(110\) メートルで通り抜けます。",
 r"The capture is only temporary. The equations run equally well backward, so a craft that came in through the door without thrust can go out again, and most do. To stay, it must brake a little and shut the door behind it. The model also leaves out the Sun and the slight ellipse of the Moon’s orbit, so real missions steer continually by small corrections.",
 r"捕獲は一時的なものです。方程式は時間を逆にしても成り立つので、推力なしで門から入った探査機はまた出ていくことができ、多くは実際に出ていきます。とどまるには、少し減速して、背後の門を閉じなければなりません。また、このモデルには太陽も、月の軌道がわずかに楕円であることも入っていないので、実際の探査機は小さな修正を続けながら飛びます。",
 'Why does a radio relay for the far side of the Moon work better on a halo orbit than exactly at \\(L_2\\)?',
 '月の裏側のための中継機は、なぜ \\(L_2\\) そのものよりハロー軌道にある方がよいのですか？',
 r"From the Earth, \(L_2\) is straight behind the Moon, so a relay there would be hidden. A large halo orbit carries it around the disc of the Moon as seen from the Earth, and it keeps both in view.",
 r"地球から見ると \(L_2\) は月の真後ろにあるので、そこに置いた中継機は隠れてしまいます。大きなハロー軌道なら、地球から見て月の円盤のまわりを回るので、地球と月の裏側の両方を見渡せます。",
 [c('view','Show','表示',0,1,1,0,[['Door at L1','L1 の門'],['Halo orbit at L2','L2 のハロー軌道']]),p('dC',r'Door opening \(C(L_1)-C\)',r'門の開き \(C(L_1)-C\)',-0.02,0.03,0.001,0.012),p('u','Crossing point, edge to edge','通過点（縁から縁まで）',-1,1,0.02,0.5),p('hd','Heading at the door (°)','門での向き（°）',-80,80,1,-25),p('k','Member of the halo family','ハロー軌道の系列の番号',0,32,1,18)])])
