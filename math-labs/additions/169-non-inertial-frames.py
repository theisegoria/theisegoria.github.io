
# Addition by hand: rotating frames (exec'd by build.py). Lab 1 is 3D.
add_expansion('non-inertial-frames','Rotating frames: Coriolis, centrifugal and the Foucault pendulum','回転座標系：コリオリ力・遠心力・フーコーの振り子',r"""Newton's laws hold in inertial frames, and the ground under our feet is not one: it turns once a sidereal day and falls freely round the Sun and with the Moon. Physics in an accelerating or rotating frame is still Newton's, provided we add inertial forces that come from the frame and not from any body.

If a frame turns at angular velocity \(\boldsymbol\Omega\), the rate of change of any vector splits as \(\big(\tfrac{d\mathbf A}{dt}\big)_{\text{in}}=\big(\tfrac{d\mathbf A}{dt}\big)_{\text{rot}}+\boldsymbol\Omega\times\mathbf A\), and applying this twice to the position turns \(m\ddot{\mathbf r}=\mathbf F\) into \(m\mathbf a'=\mathbf F-2m\boldsymbol\Omega\times\mathbf v'-m\boldsymbol\Omega\times(\boldsymbol\Omega\times\mathbf r)-m\dot{\boldsymbol\Omega}\times\mathbf r\). The second term is the Coriolis force, perpendicular to the velocity and so doing no work; the third is the centrifugal force \(m\Omega^2\mathbf r_\perp\), pointing straight away from the axis; the last, the Euler force, appears only while the rotation speeds up or slows down.

A frame that accelerates without turning adds a uniform force \(-m\mathbf A\), and a frame falling freely in a gravitational field cancels gravity at one point, leaving only its variation across the frame: the tidal field. On the rotating Earth the Coriolis force turns hurricanes, deflects long-range shells and turns the swing plane of Foucault's pendulum; the centrifugal force flattens the planet and makes the apparent \(g\) about 0.3% weaker at the equator; and the Moon's tidal field raises the ocean into two bulges.

The experiments watch a puck cross a merry-go-round from the ground and from the ride, follow a Foucault pendulum at any latitude, and compute the tide from the differential pull of the Moon.""",r"""ニュートンの法則は慣性系で成り立ちますが、足もとの地面は慣性系ではありません。恒星日に 1 回自転し、太陽のまわりを、そして月とともに自由落下しています。加速や回転をする座標系でも物理はニュートンのものですが、そのためには物体からではなく座標系から生じる慣性力を加える必要があります。

座標系が角速度 \(\boldsymbol\Omega\) で回るとき、どんなベクトルの変化率も \(\big(\tfrac{d\mathbf A}{dt}\big)_{\text{慣性}}=\big(\tfrac{d\mathbf A}{dt}\big)_{\text{回転}}+\boldsymbol\Omega\times\mathbf A\) と分かれ、これを位置に 2 回使うと \(m\ddot{\mathbf r}=\mathbf F\) は \(m\mathbf a'=\mathbf F-2m\boldsymbol\Omega\times\mathbf v'-m\boldsymbol\Omega\times(\boldsymbol\Omega\times\mathbf r)-m\dot{\boldsymbol\Omega}\times\mathbf r\) になります。第 2 項がコリオリ力で、速度に垂直なので仕事をしません。第 3 項が遠心力 \(m\Omega^2\mathbf r_\perp\) で、軸からまっすぐ外へ向きます。最後のオイラー力は、回転が速くなったり遅くなったりする間だけ現れます。

回転せずに加速する座標系は一様な力 \(-m\mathbf A\) を加え、重力場の中で自由落下する座標系は 1 点で重力を打ち消し、座標系全体にわたる重力の変化だけを残します。これが潮汐場です。自転する地球では、コリオリ力が台風を回し、長距離の砲弾をそらし、フーコーの振り子の振動面を回します。遠心力は地球を扁平にし、見かけの \(g\) を赤道で約 0.3% 弱くします。月の潮汐場は海を 2 つのふくらみに持ち上げます。

ここでの実験では、メリーゴーラウンドを横切るパックを地面と乗り物の両方から眺め、任意の緯度でフーコーの振り子を追い、月の引力の差から潮汐を計算します。""",'physics','Newton\'s laws and momentum; vectors and the cross product; circular motion and angular velocity; the simple harmonic oscillator; Newtonian gravity','ニュートンの法則と運動量、ベクトルと外積、円運動と角速度、単振動、ニュートンの重力','D. Tong · Dynamics and Relativity, Cambridge lecture notes, chapter 6: Non-inertial frames','https://www.damtp.cam.ac.uk/user/tong/relativity.html',[
L('nif-carousel','1. A puck on a merry-go-round: one path, two frames','1. メリーゴーラウンドの上のパック：1 つの経路と 2 つの座標系',
 r"""A merry-go-round of radius 3 m turns at a steady \(\Omega\), and a puck slides across its frictionless deck. No horizontal force acts on the puck, so over the ground it moves in a straight line at constant speed.

Try: Drag the gold arrow to aim the puck and the point at its foot to change where it is launched; the time slider replays the flight.

Its ground velocity is not the velocity it was given relative to the deck: the launch point was itself moving at \(\boldsymbol\Omega\times\mathbf r_0\), so \(\mathbf v=\mathbf u+\boldsymbol\Omega\times\mathbf r_0\). A rider who aims straight at the center from the rim misses it for this reason alone. In the frame of the deck the same motion is curved. Writing \(\mathbf r'(t)=R(-\Omega t)\,\mathbf r(t)\) and differentiating twice gives \(\ddot{\mathbf r}'=-2\boldsymbol\Omega\times\dot{\mathbf r}'+\Omega^2\mathbf r'\): Newton's law in the turning frame, with the Coriolis and centrifugal accelerations playing the part of forces.

The experiment draws both descriptions at once. In 3D the teal line is the path over the ground grid and the orange trail is the mark the puck leaves on the deck, carried round as the deck turns; on the right the deck is held still, and the two inertial accelerations are drawn at the puck.

The Coriolis acceleration is always at right angles to the velocity, so it bends the path to the right for a counterclockwise turn without changing the speed; the centrifugal acceleration pushes outward and speeds the puck up as it moves away from the axis. Together they conserve the Jacobi integral \(\tfrac12|\mathbf v'|^2-\tfrac12\Omega^2r'^2\), the turning frame's version of energy, which the readout checks.""",
 r"""半径 3 m のメリーゴーラウンドが一定の \(\Omega\) で回り、摩擦のない床の上をパックがすべります。パックに水平な力は働かないので、地面に対しては等速で直線上を動きます。

試す：金色の矢印をドラッグしてパックの向きを決め、その根もとの点で打ち出す位置を変えてください。時間のスライダーで運動を再生できます。

地面に対する速度は、床に対して与えた速度ではありません。打ち出した点自体が \(\boldsymbol\Omega\times\mathbf r_0\) で動いていたので、\(\mathbf v=\mathbf u+\boldsymbol\Omega\times\mathbf r_0\) です。縁から中心をまっすぐ狙った乗り手は、この理由だけで中心を外します。床の座標系では同じ運動が曲がって見えます。\(\mathbf r'(t)=R(-\Omega t)\,\mathbf r(t)\) と書いて 2 回微分すると \(\ddot{\mathbf r}'=-2\boldsymbol\Omega\times\dot{\mathbf r}'+\Omega^2\mathbf r'\) となります。これが回転座標系でのニュートンの法則で、コリオリ加速度と遠心加速度が力の役割を果たします。

実験では両方の記述を同時に描きます。3D 図では、青緑の線が地面の格子に対する経路、オレンジの跡はパックが床に残す印で、床とともに回っていきます。右の図では床を止めて描き、パックの位置に 2 つの慣性加速度を示しています。

コリオリ加速度は常に速度に直角なので、反時計回りの回転では速さを変えずに経路を右へ曲げます。遠心加速度は外向きに押し、パックが軸から離れるにつれて速くします。2 つを合わせるとヤコビ積分 \(\tfrac12|\mathbf v'|^2-\tfrac12\Omega^2r'^2\) が保存されます。回転座標系でのエネルギーにあたる量で、読み取り欄で確かめられます。""",
 [('Ground velocity','地面に対する速度',r"\mathbf v=\mathbf u+\boldsymbol\Omega\times\mathbf r_0"),
  ('Motion on the deck','床の上での運動',r"\ddot{\mathbf r}'=-2\boldsymbol\Omega\times\dot{\mathbf r}'+\Omega^2\mathbf r'"),
  ('Jacobi integral','ヤコビ積分',r"\tfrac12|\mathbf v'|^2-\tfrac12\Omega^2r'^2=\text{const}")],
 r"With \(\Omega=0.8\) rad/s and the puck pushed from the center at \(u=2\) m/s, it reaches the rim after \(t_1=3/2=1.5\) s, while the deck turns by \(0.8\times1.5=1.2\) rad, or \(68.8^\circ\): the trail on the deck is the spiral \(r'=ut\), \(\theta'=-\Omega t\). At launch the Coriolis acceleration is \(2\Omega u=3.2\) m/s² and the centrifugal acceleration zero; at the rim the speed relative to the deck has grown to \(\sqrt{2^2+(0.8\times3)^2}=3.12\) m/s, and \(\tfrac12(3.12)^2-\tfrac12(0.8)^2(3)^2=2.0\) m²/s², the same as at launch.",
 r"\(\Omega=0.8\) rad/s で、パックを中心から \(u=2\) m/s で押し出すと、\(t_1=3/2=1.5\) 秒で縁に着き、その間に床は \(0.8\times1.5=1.2\) rad、つまり \(68.8^\circ\) 回ります。床の上の跡はらせん \(r'=ut\)、\(\theta'=-\Omega t\) です。打ち出した瞬間のコリオリ加速度は \(2\Omega u=3.2\) m/s²、遠心加速度は 0 です。縁では床に対する速さは \(\sqrt{2^2+(0.8\times3)^2}=3.12\) m/s に増えていて、\(\tfrac12(3.12)^2-\tfrac12(0.8)^2(3)^2=2.0\) m²/s² は打ち出したときと同じです。",
 r"The puck is frictionless by assumption. A ball rolling on a turntable is a different problem: friction at the contact couples its spin to the deck, and it famously moves in circles rather than spirals. The trail is drawn in the deck's own coordinates, so it is fixed to the deck and turns with it, exactly as an ink mark would.",
 r"パックには摩擦がないと仮定しています。回転台の上を転がるボールは別の問題で、接点での摩擦が回転を床と結びつけ、らせんではなく円を描くことが知られています。跡は床自身の座標で描いているので、インクの印と同じように床に固定され、床とともに回ります。",
 'A rider at the rim of a turning merry-go-round throws a ball straight at the center. Does it pass through the center?','回るメリーゴーラウンドの縁にいる乗り手が、中心をまっすぐ狙ってボールを投げます。ボールは中心を通りますか？',
 r"No. Over the ground the ball keeps the rider's tangential velocity \(\Omega r_0\) as well as the throw, so its straight path passes the center at a distance. Seen from the ride the same miss appears as a Coriolis deflection to the right for a counterclockwise turn.",
 r"通りません。地面に対してボールは投げた速度に加えて乗り手の接線方向の速度 \(\Omega r_0\) を保つので、その直線経路は中心から離れたところを通ります。乗り物から見ると、同じ外れが、反時計回りの回転では右向きのコリオリによる曲がりとして現れます。",
 [p('om',r'Turning rate \(\Omega\) (rad/s)',r'回転の速さ \(\Omega\)（rad/s）',0,1.5,0.05,0.8),p('r0',r'Launch radius \(r_0\) (m)',r'打ち出す半径 \(r_0\)（m）',0,2.8,0.05,0),p('u',r'Launch speed on the deck \(u\) (m/s)',r'床に対する打ち出しの速さ \(u\)（m/s）',0.5,5,0.1,2),p('ang','Launch direction on the deck (°)','床に対する打ち出しの向き（°）',0,360,1,0),p('tau',r'Time into the flight \(t/t_1\)',r'経過時間 \(t/t_1\)',0,1,0.01,0.9)]),
L('nif-foucault','2. The Foucault pendulum: Earth turning under a swing','2. フーコーの振り子：振れの下で回る地球',
 r"""In 1851 Léon Foucault hung a 28 kg bob on a 67 m wire from the dome of the Panthéon in Paris and showed that its swing plane slowly turns, clockwise seen from above, at about \(11^\circ\) an hour.

Try: The animation exaggerates \(\Omega/\omega_0\) so that the turning shows within a few swings; press Play to draw it, and drag the gold point on the graph to change the latitude.

In the frame of the floor the bob obeys \(\ddot{\mathbf r}=-\omega_0^2\mathbf r-2\boldsymbol\Omega\times\dot{\mathbf r}\) for small swings, with \(\omega_0^2=g/\ell\). Only the vertical component \(\Omega_z=\Omega\sin\varphi\) of Earth's rotation matters for horizontal motion, and with \(\zeta=x+iy\) (east and north) the equations combine to \(\ddot\zeta+2i\Omega_z\dot\zeta+\omega_0^2\zeta=0\). Its solutions are \(\zeta=e^{-i\Omega_zt}\big(Ae^{i\omega t}+Be^{-i\omega t}\big)\) with \(\omega=\sqrt{\omega_0^2+\Omega_z^2}\): an ordinary pendulum orbit multiplied by a slow rotation at \(-\Omega_z\).

So the plane turns at \(\Omega\sin\varphi\), clockwise in the northern hemisphere and counterclockwise in the southern, with period \(T=23.93\ \text{h}/|\sin\varphi|\). At the pole this is simply the floor turning under a swing plane fixed among the stars; at the equator the local vertical never turns about itself and the plane stays put.

The rate is a geometric fact as much as a dynamical one: carrying the swing plane round a latitude circle by parallel transport returns it turned by the enclosed solid angle \(2\pi(1-\sin\varphi)\), so relative to the turning ground it has gained \(2\pi\sin\varphi\) per day. Released from rest at the end of its swing, the bob traces a rosette with cusps at the outer circle; pushed from the center, it traces a star of lines through the middle.""",
 r"""1851 年、レオン・フーコーはパリのパンテオンのドームから長さ 67 m の針金で 28 kg のおもりを吊るし、その振動面が上から見て時計回りに 1 時間あたり約 \(11^\circ\) ずつゆっくり回ることを示しました。

試す：アニメーションでは数回の振動で回転が見えるように \(\Omega/\omega_0\) を誇張しています。再生を押すと描かれ、グラフの金色の点をドラッグすると緯度が変わります。

床の座標系では、小さな振れのおもりは \(\omega_0^2=g/\ell\) として \(\ddot{\mathbf r}=-\omega_0^2\mathbf r-2\boldsymbol\Omega\times\dot{\mathbf r}\) に従います。水平な運動に効くのは地球の自転の鉛直成分 \(\Omega_z=\Omega\sin\varphi\) だけで、\(\zeta=x+iy\)（東と北）とおくと方程式は \(\ddot\zeta+2i\Omega_z\dot\zeta+\omega_0^2\zeta=0\) にまとまります。解は \(\omega=\sqrt{\omega_0^2+\Omega_z^2}\) として \(\zeta=e^{-i\Omega_zt}\big(Ae^{i\omega t}+Be^{-i\omega t}\big)\) です。ふつうの振り子の軌道に、\(-\Omega_z\) のゆっくりした回転を掛けたものです。

したがって振動面は \(\Omega\sin\varphi\) で回り、北半球では時計回り、南半球では反時計回りで、周期は \(T=23.93\ \text{時間}/|\sin\varphi|\) です。極では、星々に対して固定された振動面の下で床が回るだけです。赤道では局所的な鉛直方向がそれ自身のまわりに回らないので、振動面は動きません。

この速さは力学の事実であると同時に幾何の事実でもあります。振動面を緯線に沿って平行移動で一周させると、囲む立体角 \(2\pi(1-\sin\varphi)\) だけ回って戻るので、回る地面に対しては 1 日に \(2\pi\sin\varphi\) だけ回ったことになります。振れの端で静かに放すと、おもりは外側の円に尖点をもつバラ模様を描きます。中心から押し出すと、中央を通る線の星形を描きます。""",
 [('Equation of motion','運動方程式',r"\ddot\zeta+2i\Omega\sin\varphi\,\dot\zeta+\omega_0^2\zeta=0"),
  ('Solution','解',r"\zeta=e^{-i\Omega\sin\varphi\,t}\big(Ae^{i\omega t}+Be^{-i\omega t}\big)"),
  ('Time for one turn','1 回転の時間',r"T_{\text{turn}}=\frac{23.93\ \text{h}}{|\sin\varphi|}")],
 r"In Paris, \(\varphi=48.85^\circ\), the plane turns at \(15.04^\circ\times\sin48.85^\circ=11.33^\circ\) per hour and completes a turn in \(23.93/0.7530=31.8\) hours. The Panthéon pendulum swings with period \(2\pi\sqrt{67/9.81}=16.4\) s, so in one swing the plane turns by only \(0.052^\circ\), about 2.7 mm at the end of a 3 m swing: a stylus under Foucault's bob scraped its path into a ring of sand, so the turning showed swing by swing.",
 r"パリ（\(\varphi=48.85^\circ\)）では振動面は 1 時間に \(15.04^\circ\times\sin48.85^\circ=11.33^\circ\) 回り、\(23.93/0.7530=31.8\) 時間で一回転します。パンテオンの振り子の周期は \(2\pi\sqrt{67/9.81}=16.4\) 秒なので、1 回の振動で振動面は \(0.052^\circ\) しか回りません。3 m の振れの端で約 2.7 mm です。フーコーのおもりの下の針は砂を盛った輪に跡を刻み、振動ごとの回転を見えるようにしました。",
 r"The equations are linearized: for large swings a spherical pendulum precesses on its own, by an amount proportional to the area of its slightly elliptical orbit, which can swamp the Coriolis effect unless the bob is released very carefully, as Foucault did by burning the thread that held it. The figure exaggerates \(\Omega/\omega_0\) by about a hundred times; the graph on the right shows the true rate.",
 r"方程式は線形化しています。大きな振れでは球面振り子は、わずかに楕円になった軌道の面積に比例してそれ自体で歳差運動し、おもりをごく注意深く放さないとコリオリの効果を覆い隠してしまいます。フーコーはおもりを留めた糸を焼き切ってこれを避けました。図では \(\Omega/\omega_0\) を約 100 倍に誇張しています。右のグラフは本当の速さを示しています。",
 'Does a Foucault pendulum in Sydney (latitude 33.9° S) turn clockwise or counterclockwise, and how long does one turn take?','シドニー（南緯 33.9°）のフーコーの振り子は時計回りと反時計回りのどちらに回り、一回転に何時間かかりますか？',
 r"Counterclockwise seen from above, since \(\sin\varphi<0\) in the southern hemisphere, and one turn takes \(23.93/\sin33.9^\circ\approx42.9\) hours.",
 r"南半球では \(\sin\varphi<0\) なので、上から見て反時計回りです。一回転には \(23.93/\sin33.9^\circ\approx42.9\) 時間かかります。",
 [p('lat',r'Latitude \(\varphi\) (°)',r'緯度 \(\varphi\)（°）',-90,90,0.05,48.85),p('ex',r'Exaggerated \(\Omega/\omega_0\)',r'誇張した \(\Omega/\omega_0\)',0.005,0.08,0.005,0.03),c('mode','Start','振り出し方',0,1,1,0,[['Released from rest','静かに放す'],['Pushed from the center','中心から押し出す']]),p('nsw','Swings shown','表示する振動の回数',2,40,1,16)]),
L('nif-tides','3. Tides: the differential pull of the Moon','3. 潮汐：月の引力の差',
 r"""The Earth and the Moon fall freely round their common center of mass, so in a frame moving with the Earth's center, but not turning, the Moon's attraction at the center is canceled exactly by the inertial force of the frame's acceleration. What is left at a point \(\mathbf r\) is the difference \(GM\big[(\mathbf d-\mathbf r)/|\mathbf d-\mathbf r|^3-\mathbf d/d^3\big]\), the tidal acceleration.

Try: Press Play to carry the observer round for two days; change the Moon's distance, its declination and the observer's latitude.

Expanding in \(r/d\) gives its leading term \((GM/d^3)\big(3(\mathbf r\cdot\hat{\mathbf d})\hat{\mathbf d}-\mathbf r\big)\): a stretch of \(2GMr/d^3\) along the line to the Moon and a squeeze of half that across it, falling off as \(1/d^3\) rather than \(1/d^2\). It comes from the potential \(-\big(GMr^2/d^3\big)P_2(\cos\psi)\), where \(\psi\) is the angle from the sub-lunar point and \(P_2(c)=\tfrac12(3c^2-1)\).

If the oceans covered the globe and had time to settle, the sea surface would be a level surface of gravity plus this potential, which lifts it by \(\eta=\frac{M}{M_\oplus}\frac{R^4}{d^3}P_2(\cos\psi)\): two bulges, one facing the Moon and one opposite.

As the Earth turns, a place passes under both bulges, so there are two high waters each lunar day of 24 h 50 min, one every 12 h 25 min. When the Moon stands north or south of the equator the bulges are tilted, and a place off the equator passes through the thick part of one and the thin part of the other: the two daily highs differ, the diurnal inequality. The Sun adds its own tide, 0.46 as large, which reinforces the Moon's at new and full moon (spring tides) and partly cancels it at the quarters (neap tides).""",
 r"""地球と月は共通の重心のまわりを自由落下しているので、地球の中心とともに動き、回転はしない座標系では、中心での月の引力は座標系の加速度による慣性力でちょうど打ち消されます。点 \(\mathbf r\) に残るのは差 \(GM\big[(\mathbf d-\mathbf r)/|\mathbf d-\mathbf r|^3-\mathbf d/d^3\big]\) で、これが潮汐加速度です。

試す：再生を押すと観測者が 2 日間運ばれます。月の距離、赤緯、観測者の緯度を変えてみてください。

\(r/d\) で展開すると主要項は \((GM/d^3)\big(3(\mathbf r\cdot\hat{\mathbf d})\hat{\mathbf d}-\mathbf r\big)\) で、月への方向に \(2GMr/d^3\) の引き伸ばし、それと直角な方向にその半分の押し縮めになり、\(1/d^2\) ではなく \(1/d^3\) で弱まります。これはポテンシャル \(-\big(GMr^2/d^3\big)P_2(\cos\psi)\) から来ます。\(\psi\) は月の直下点からの角度、\(P_2(c)=\tfrac12(3c^2-1)\) です。

海が地球全体を覆い、落ち着く時間があれば、海面は重力とこのポテンシャルの等位面になり、\(\eta=\frac{M}{M_\oplus}\frac{R^4}{d^3}P_2(\cos\psi)\) だけ持ち上がります。月に向いた側と反対側の 2 つのふくらみです。

地球が自転すると、ある場所は両方のふくらみの下を通るので、24 時間 50 分の太陰日に 2 回、12 時間 25 分ごとに満潮が来ます。月が赤道の北や南にあるときはふくらみが傾き、赤道から離れた場所は一方の厚い部分と他方の薄い部分を通ります。1 日 2 回の満潮の高さが違う、日潮不等です。太陽も 0.46 倍の大きさの潮を加え、新月と満月には月の潮を強め（大潮）、上弦と下弦には一部を打ち消します（小潮）。""",
 [('Tidal acceleration','潮汐加速度',r"\begin{aligned}\mathbf a_{\text{tide}}&=GM\Big[\frac{\mathbf d-\mathbf r}{|\mathbf d-\mathbf r|^3}-\frac{\mathbf d}{d^3}\Big]\\&\approx\frac{GM}{d^3}\big(3(\mathbf r\cdot\hat{\mathbf d})\hat{\mathbf d}-\mathbf r\big)\end{aligned}"),
  ('Height of the tide','潮の高さ',r"\eta=\frac{M}{M_\oplus}\frac{R^4}{d^3}P_2(\cos\psi)")],
 r"With \(M/M_\oplus=0.0123\), \(R=6371\) km and \(d=384{,}400\) km, \(\frac{M}{M_\oplus}\frac{R^4}{d^3}=0.0123\times6.371\times10^6\ \text{m}\times(6371/384400)^3=0.357\) m. On the equator with the Moon overhead the sea stands \(0.357\) m above the mean at high water and \(0.178\) m below it at low water, a range of 0.54 m. At latitude \(45^\circ\) with the Moon at declination \(18^\circ\), the two highs of a day are \(+0.25\) m and \(-0.07\) m.",
 r"\(M/M_\oplus=0.0123\)、\(R=6371\) km、\(d=384{,}400\) km とすると、\(\frac{M}{M_\oplus}\frac{R^4}{d^3}=0.0123\times6.371\times10^6\ \text{m}\times(6371/384400)^3=0.357\) m です。赤道で月が真上にあるとき、海面は満潮で平均より \(0.357\) m 高く、干潮で \(0.178\) m 低くなり、潮位差は 0.54 m です。緯度 \(45^\circ\) で月の赤緯が \(18^\circ\) のとき、1 日 2 回の満潮は \(+0.25\) m と \(-0.07\) m です。",
 r"This is the equilibrium tide of an ocean with no continents and no inertia. Real tides are the response of ocean basins to this forcing: they lag the Moon, swirl round amphidromic points where the range is zero, and resonate to ranges of about 16 m in the Bay of Fundy. The heights quoted are relative to the mean sea level and ignore the yielding of the solid Earth, which reduces the equilibrium tide by about 30%.",
 r"これは、大陸も慣性もない海の平衡潮です。実際の潮汐はこの強制に対する海盆の応答で、月から遅れ、潮位差が 0 になる無潮点のまわりを回り、ファンディ湾では共鳴して約 16 m の潮位差になります。示した高さは平均海面からの高さで、固体地球の変形は無視しています。これを入れると平衡潮は約 30% 小さくなります。",
 'Why are there two high tides a day and not one, when the Moon is on only one side of the Earth?','月は地球の片側にしかないのに、満潮が 1 日に 1 回ではなく 2 回あるのはなぜですか？',
 r"Only the difference of the pull from its value at the center acts in the Earth's falling frame. The near side is pulled more than the center and the far side less, so both move away from the center: the tidal field stretches the Earth along the Moon's direction, and a place passes under both bulges each lunar day.",
 r"落下する地球の座標系で働くのは、引力の中心での値からの差だけです。近い側は中心より強く、遠い側は弱く引かれるので、どちらも中心から離れる向きに動きます。潮汐場は地球を月の方向に引き伸ばし、ある場所は太陰日ごとに両方のふくらみの下を通ります。",
 [p('dist',r'Moon distance \(d\) (Earth radii)',r'月の距離 \(d\)（地球半径）',40,80,0.1,60.3),p('dec',r'Moon declination \(\delta\) (°)',r'月の赤緯 \(\delta\)（°）',-28.5,28.5,0.5,0),p('lat',r'Observer latitude \(\lambda\) (°)',r'観測者の緯度 \(\lambda\)（°）',-80,80,1,30),c('sun','Sun','太陽',0,2,1,0,[['Moon only','月だけ'],['Spring: new moon','大潮：新月'],['Neap: first quarter','小潮：上弦']])])])
