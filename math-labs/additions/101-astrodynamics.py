# Addition by hand: astrodynamics (exec'd by build.py). Labs 1 and 2 are 3D.
add_expansion('astrodynamics','Astrodynamics: getting from orbit to orbit','アストロダイナミクス：軌道から軌道へ',r"""A spacecraft in orbit cannot simply steer toward where it wants to go. Between engine firings it coasts on a Kepler ellipse fixed by its position and velocity, and the only way to reach another orbit is to change that velocity at the right place, by the right amount, in the right direction.

The price of every maneuver is its change in velocity, delta-v, because the rocket equation turns delta-v into propellant exponentially: the 3.9 km/s needed to go from a low orbit to the geostationary one costs about 70 per cent of the spacecraft’s mass with a good storable engine. That is why mission design is a hunt for cheap routes.

The vis-viva equation gives the speed anywhere on an orbit from its size alone, so it prices any transfer. Two burns on a half-ellipse, the Hohmann transfer, are the cheapest way between nearby circles, yet beyond a radius ratio of 11.94 a detour far outward can be cheaper.

Turning an orbit’s plane is so expensive at low altitude that rockets launch eastward from sites near the equator and make the turn at the slow, distant apogee. And a planet’s gravity can hand a spacecraft speed for free, by turning its velocity in the planet’s frame while the planet carries it along. These experiments price the transfers, tilt the orbits and fly a spacecraft past Jupiter.""",r"""軌道上の宇宙機は、行きたい方向へそのまま舵を切ることはできません。エンジンを噴射していない間は、位置と速度で決まるケプラーの楕円の上を慣性で進むだけです。別の軌道へ移る唯一の方法は、正しい場所で、正しい量だけ、正しい向きに速度を変えることです。

すべての軌道変更の値段は速度の変化量、デルタ v です。ロケット方程式がデルタ v を推進剤の量へ指数関数的に変えるからです。低軌道から静止軌道へ移るのに必要な 3.9 km/s には、性能のよい貯蔵可能推進剤のエンジンでも宇宙機の質量の約 70% を費やします。そのため軌道計画は安い経路探しになります。

活力積分（vis-viva の式）は軌道の大きさだけから軌道上の任意の点の速さを与えるので、どんな遷移にも値段をつけられます。半楕円の上で 2 回噴射するホーマン遷移は近い円軌道どうしを結ぶ最も安い方法ですが、半径の比が 11.94 を超えると、いったん遠くへ回り道するほうが安くなることがあります。

軌道面を回す費用は低高度ではとても高いので、ロケットは赤道に近い発射場から東へ打ち上げ、遅くて遠い遠地点で面を回します。そして惑星の重力は、惑星の座標系で速度の向きを変え、その間に惑星が宇宙機を運ぶことで、ただで速さを与えてくれます。ここでの実験では、遷移に値段をつけ、軌道を傾け、宇宙機に木星のそばを通過させます。""",'engineering','Newtonian mechanics and orbital motion, vectors, trigonometry','ニュートン力学と軌道運動、ベクトル、三角法','MIT OpenCourseWare · 16.346 Astrodynamics (R. H. Battin); also H. D. Curtis, Orbital Mechanics for Engineering Students','https://ocw.mit.edu/courses/16-346-astrodynamics-fall-2008/',[
L('hohmann-transfer','1. Hohmann and bi-elliptic transfers: the price of a bigger orbit','1. ホーマン遷移と二楕円遷移：大きな軌道の値段',
 r"""Between burns a spacecraft follows a Kepler ellipse, and the vis-viva equation gives its speed at distance \(r\) from the semi-major axis \(a\) alone. To climb from a circle of radius \(r_1\) to one of radius \(r_2\), the Hohmann transfer fires prograde once to stretch the circle into an ellipse whose far point touches \(r_2\), coasts half an orbit, and fires prograde again at apoapsis to round the orbit off.

Try: Move the target radius outward, switch between the Hohmann and bi-elliptic transfers, and compare their costs beyond 11.94 times the starting radius.

Each burn is tangential, so no velocity is wasted turning. Measured in units of the starting circular speed, the cost depends only on \(R=r_2/r_1\). A bi-elliptic transfer goes out beyond the target to \(r_b\), where the spacecraft is so slow that raising its periapsis is cheap, and then brakes at \(r_2\). It needs three burns and far more time, but beyond \(R=11.94\) a distant enough \(r_b\) wins, and beyond \(R=15.58\), where the Hohmann cost itself peaks, every bi-elliptic transfer wins. The rocket equation turns the total into propellant.""",
 r"""噴射と噴射の間、宇宙機はケプラーの楕円を進み、距離 \(r\) での速さは活力積分によって長半径 \(a\) だけから決まります。半径 \(r_1\) の円軌道から半径 \(r_2\) の円軌道へ上がるホーマン遷移では、まず進行方向に 1 回噴射して円を楕円に引き伸ばし、その遠い点が \(r_2\) に届くようにします。半周だけ慣性で進み、遠点でもう一度進行方向に噴射して軌道を円にします。

試す：目標の半径を外へ動かし、ホーマン遷移と二楕円遷移を切り替えて、最初の半径の 11.94 倍を超えたところで費用を比べてください。

どちらの噴射も接線方向なので、向きを変えるために速度を無駄にしません。最初の円軌道速度を単位にすると、費用は \(R=r_2/r_1\) だけで決まります。二楕円遷移は目標よりさらに外の \(r_b\) まで出ていきます。そこでは宇宙機がとても遅いので、近点を上げるのが安く済みます。その後 \(r_2\) で減速します。噴射は 3 回でずっと時間がかかりますが、\(R=11.94\) を超えると十分遠くの \(r_b\) を選べば安くなり、ホーマン遷移の費用そのものが最大になる \(R=15.58\) を超えると、どの二楕円遷移も安くなります。ロケット方程式が総量を推進剤の量に変えます。""",
 [('Vis-viva equation','活力積分',r"v^2=\mu\Bigl(\frac2r-\frac1a\Bigr)"),
  ('The two burns','2 回の噴射',r"\begin{aligned}\Delta v_1&=\sqrt{\frac{\mu}{r_1}}\Bigl(\sqrt{\frac{2r_2}{r_1+r_2}}-1\Bigr)\\\Delta v_2&=\sqrt{\frac{\mu}{r_2}}\Bigl(1-\sqrt{\frac{2r_1}{r_1+r_2}}\Bigr)\end{aligned}"),
  ('Time of the transfer','遷移の時間',r"t=\pi\sqrt{\frac{(r_1+r_2)^3}{8\mu}}"),
  ('Rocket equation','ロケット方程式',r"\frac{m_0}{m_f}=e^{\Delta v/I_{sp}g_0}")],
 r'From a 300 km orbit (\(r_1=6678\) km, \(v_{c1}=7.726\) km/s) to geostationary radius \(r_2=42164\) km with \(\mu=398600.4418\ \mathrm{km^3/s^2}\): the transfer ellipse has \(a=24421\) km, the speed at perigee is 10.152 km/s, so \(\Delta v_1=2.426\) km/s; at apogee it is 1.608 km/s against the circular 3.075 km/s, so \(\Delta v_2=1.467\) km/s. The total is 3.893 km/s and the coast takes 5.28 h. With an apogee engine of \(I_{sp}=320\) s the mass ratio is \(e^{3.893/3.138}=3.46\): 71% of the starting mass is propellant. For \(R=20\), a bi-elliptic transfer out to \(r_b=3r_2\) saves 108 m/s over Hohmann (4.023 against 4.131 km/s) but takes 13.2 days instead of 1.07.',
 r'\(r_1\)=6678 km から（\(v_{c1}=7.726\) km/s）静止軌道の半径 \(r_2=42164\) km へ、\(\mu=398600.4418\ \mathrm{km^3/s^2}\) で移ります。遷移楕円は \(a=24421\) km で、近地点での速さは 10.152 km/s なので \(\Delta v_1=2.426\) km/s です。遠地点では 1.608 km/s で、円軌道速度 3.075 km/s との差から \(\Delta v_2=1.467\) km/s です。合計は 3.893 km/s、慣性飛行は 5.28 時間かかります。\(I_{sp}=320\) s のアポジエンジンなら質量比は \(e^{3.893/3.138}=3.46\) で、最初の質量の 71% が推進剤です。\(R=20\) では、\(r_b=3r_2\) まで出る二楕円遷移はホーマン遷移より 108 m/s 安くなります（4.023 km/s 対 4.131 km/s）が、1.07 日ではなく 13.2 日かかります。',
 r'Burns are treated as impulsive (instantaneous); a real burn of several minutes loses a little to gravity. The Earth is a point mass with no atmosphere, oblateness or Moon. Hohmann is the cheapest two-impulse transfer between coplanar circles, not the cheapest of all maneuvers. The bi-elliptic times assume \(r_b\) is reached; for large \(r_b\) the Moon and the Sun would disturb the orbit badly.',
 r'噴射は瞬間的（インパルス的）として扱います。実際の数分間の噴射では、重力によるわずかな損失があります。地球は大気も扁平さも月もない質点とします。ホーマン遷移は同一平面上の円軌道どうしの 2 回噴射の遷移の中で最も安いもので、あらゆる軌道変更の中で最も安いわけではありません。二楕円遷移の所要時間は \(r_b\) に到達できるものとしていますが、\(r_b\) が大きいと月や太陽が軌道を大きく乱します。',
 'Why are both Hohmann burns made in the direction of motion?','ホーマン遷移の 2 回の噴射がどちらも進行方向なのはなぜですか？',
 r'A burn along the velocity changes only the speed, and by vis-viva the speed at a point sets the size of the orbit. Any sideways component would also turn the velocity, which costs delta-v without making the orbit bigger.',
 r'速度に沿った噴射は速さだけを変え、活力積分によればある点での速さが軌道の大きさを決めます。横向きの成分があると速度の向きも変わり、軌道を大きくしないのにデルタ v を費やします。',
 [p('h1',r'Initial altitude (km)',r'最初の高度（km）',200,1000,10,300),p('r2',r'Target radius \(r_2\) (km)',r'目標の半径 \(r_2\)（km）',8000,200000,1,42164),p('mode','Transfer','遷移',0,1,1,0)+[[['Hohmann','ホーマン'],['Bi-elliptic','二楕円']]],p('k',r'Bi-elliptic \(r_b/r_2\)',r'二楕円の \(r_b/r_2\)',1,8,0.05,3)]),
L('plane-change','2. Plane changes: why rockets launch east and turn at apogee','2. 軌道面の変更：ロケットが東へ打ち上げ、遠地点で向きを変える理由',
 r"""A launch due east from latitude \(\varphi\) puts the spacecraft in an orbit inclined at \(i=\varphi\), the lowest inclination it can reach; any other azimuth \(\beta\) gives more, through \(\cos i=\cos\varphi\sin\beta\), and an eastward launch also borrows the ground’s rotation, \(465\cos\varphi\) m/s. A geostationary satellite must end up over the equator, so a launch from Cape Canaveral leaves \(28.5^\circ\) to remove.

Try: Move the launch site toward the equator, then shift a few degrees of the turn to perigee and watch the total cost.

Turning a velocity \(v\) through \(\Delta i\) without changing its size costs \(2v\sin(\Delta i/2)\), proportional to the speed, so the turn is made where the spacecraft is slowest: at the apogee of the transfer orbit, where it is also about to fire to circularize. One burn then does both jobs, and the law of cosines prices it.

Moving a few degrees of the turn into the perigee burn costs almost nothing there, because it is small next to the speed change, and it thins the apogee triangle: the total falls by about 25 m/s from the Cape.""",
 r"""緯度 \(\varphi\) から真東に打ち上げると、宇宙機は傾斜角 \(i=\varphi\) の軌道に入ります。これが到達できる最小の傾斜角で、他の方位角 \(\beta\) では \(\cos i=\cos\varphi\sin\beta\) により傾斜角は大きくなります。東向きの打ち上げは地面の自転 \(465\cos\varphi\) m/s も借りられます。静止衛星は最後には赤道の上にいなければならないので、ケープカナベラルから打ち上げると \(28.5^\circ\) の傾きを取り除く必要があります。

試す：発射場を赤道に近づけてください。次に、回転のうち数度を近地点に移して、総量がどう変わるかを見てください。

速度 \(v\) の大きさを変えずに向きを \(\Delta i\) だけ回す費用は \(2v\sin(\Delta i/2)\) で、速さに比例します。そこで、宇宙機が最も遅い場所、すなわち遷移軌道の遠地点で向きを変えます。そこではちょうど円軌道化の噴射も行います。1 回の噴射で両方の仕事をこなし、その費用は余弦定理で求まります。

回転のうち数度を近地点の噴射に移しても、そこでは速さの変化に比べて小さいのでほとんど費用はかからず、遠地点の三角形が細くなります。ケープからの場合、総量は約 25 m/s 下がります。""",
 [('Cost of a pure turn','向きだけを変える費用',r"\Delta v_{\rm turn}=2v\sin\frac{\Delta i}{2}"),
  ('Turn and speed together','向きと速さを同時に',r"\Delta v=\sqrt{v_1^2+v_2^2-2v_1v_2\cos\Delta i}"),
  ('Launch azimuth','打ち上げの方位角',r"\sin\beta=\frac{\cos i}{\cos\varphi}"),
  ('Speed of the ground','地面の速さ',r"v_{\rm rot}=465.1\cos\varphi\ \mathrm{m/s}")],
 r"From a 300 km parking orbit to geostationary orbit, the apogee speed is \(v_a=1.608\) km/s and the target speed \(v_{c2}=3.075\) km/s. From Kourou (\(5.2^\circ\)) the apogee burn has \(\Delta v^2=1.608^2+3.075^2-2(1.608)(3.075)\cos5.2^\circ\), so it is 1.481 km/s, and the trip costs 3.906 km/s. From Cape Canaveral (\(28.5^\circ\)) it is 1.830 km/s and 4.256 km/s; removing \(2.2^\circ\) at perigee lowers this to 4.231 km/s. Making the whole \(28.5^\circ\) turn in the parking orbit instead would cost \(2(7.726)\sin14.25^\circ=3.803\) km/s on its own. Kourou also gains 463 m/s from the Earth’s rotation against 409 m/s at the Cape, and a launch from the Cape to the \(51.6^\circ\) orbit of the space station flies at azimuth \(45.0^\circ\).",
 r"高度 300 km の待機軌道から静止軌道へ移るとき、遠地点速度は \(v_a=1.608\) km/s、目標の速さは \(v_{c2}=3.075\) km/s です。クールー（\(5.2^\circ\)）からなら遠地点の噴射は \(\Delta v^2=1.608^2+3.075^2-2(1.608)(3.075)\cos5.2^\circ\) から 1.481 km/s で、全体で 3.906 km/s かかります。ケープカナベラル（\(28.5^\circ\)）からなら 1.830 km/s と 4.256 km/s で、近地点で \(2.2^\circ\) を取り除くと 4.231 km/s に下がります。代わりに \(28.5^\circ\) の回転をすべて待機軌道で行うと、それだけで \(2(7.726)\sin14.25^\circ=3.803\) km/s かかります。クールーは地球の自転から 463 m/s を得ますが、ケープでは 409 m/s です。ケープから傾斜角 \(51.6^\circ\) の宇宙ステーションの軌道へ打ち上げるときの方位角は \(45.0^\circ\) です。",
 r'Burns are impulsive and the parking orbit is circular at 300 km; real geostationary transfers often use higher perigees, supersynchronous apogees or several apogee burns. The rotation boost is the eastward ground speed only; the azimuth formula ignores the rotation’s small effect on the inclination actually reached. Sites: Cape Canaveral \(28.5^\circ\) N, Kourou \(5.2^\circ\) N, Tanegashima \(30.4^\circ\) N, Baikonur \(45.9^\circ\) N.',
 r'噴射はインパルス的とし、待機軌道は高度 300 km の円軌道とします。実際の静止トランスファーでは、近地点を高くしたり、遠地点を静止軌道より高くしたり、遠地点で何回かに分けて噴射したりすることがよくあります。自転による加速は地面の東向きの速さだけで、方位角の式は、実際に得られる傾斜角への自転のわずかな影響を無視しています。発射場：ケープカナベラル北緯 \(28.5^\circ\)、クールー北緯 \(5.2^\circ\)、種子島北緯 \(30.4^\circ\)、バイコヌール北緯 \(45.9^\circ\)。',
 'Why not remove the inclination right after launch?','打ち上げ直後に傾きを取り除かないのはなぜですか？',
 r'In low orbit the spacecraft moves at 7.7 km/s, and turning a velocity costs \(2v\sin(\Delta i/2)\). At the transfer apogee it moves at only 1.6 km/s, and the turn can share the circularisation burn, so the same change of plane costs a small fraction there.',
 r'低軌道では宇宙機は 7.7 km/s で動いており、速度の向きを回す費用は \(2v\sin(\Delta i/2)\) です。遷移軌道の遠地点では 1.6 km/s しかなく、回転を円軌道化の噴射と共有できるので、同じ面の変更がずっと少ない費用で済みます。',
 [p('lat',r'Launch latitude \(\varphi\) (°)',r'発射場の緯度 \(\varphi\)（°）',0,60,0.1,28.5),p('inc',r'Parking-orbit inclination \(i\) (°)',r'待機軌道の傾斜角 \(i\)（°）',0,90,0.1,28.5),p('alpha',r'Turn at perigee \(\alpha\) (°)',r'近地点での回転 \(\alpha\)（°）',0,15,0.1,0)]),
L('gravity-assist','3. Gravity assist: speed from a passing planet','3. スイングバイ：通り過ぎる惑星から速さをもらう',
 r"""Seen from the planet, a flyby is an ordinary hyperbola: the spacecraft falls in, swings round periapsis and climbs out again with exactly the speed \(v_\infty\) it arrived with, its direction turned through \(\delta\). The closer the pass and the slower the approach, the smaller the eccentricity and the larger the turn.

Try: Bring the periapsis closer and slow the approach to turn the path more, then compare passing behind Jupiter with passing in front.

Seen from the Sun, the planet is moving at \(V_p\), and the spacecraft’s velocity is \(\mathbf V_p+\mathbf v_\infty\) before and after. Turning \(\mathbf v_\infty\) changes the length of that sum, so the spacecraft leaves the encounter faster or slower than it came, and its orbital energy about the Sun changes by \(\mathbf V_p\cdot\Delta\mathbf v_\infty\). Passing behind the planet speeds the spacecraft up; passing in front slows it down. The energy comes from the planet, whose orbit changes by an immeasurably small amount.""",
 r"""惑星から見ると、フライバイはありふれた双曲線です。宇宙機は落ち込み、近点のまわりを回り、到着したときとちょうど同じ速さ \(v_\infty\) で、向きだけを \(\delta\) 回して登っていきます。近くを通るほど、またゆっくり近づくほど、離心率は小さく、曲がる角は大きくなります。

試す：近点を近づけ、接近を遅くして、進路を大きく曲げてください。次に、木星の後ろと前を通る場合を比べてください。

太陽から見ると惑星は \(V_p\) で動いており、宇宙機の速度は前も後も \(\mathbf V_p+\mathbf v_\infty\) です。\(\mathbf v_\infty\) の向きを変えるとこの和の長さが変わるので、宇宙機は来たときより速く、または遅く遭遇を終え、太陽のまわりの軌道エネルギーは \(\mathbf V_p\cdot\Delta\mathbf v_\infty\) だけ変わります。惑星の後ろを通ると速くなり、前を通ると遅くなります。エネルギーは惑星から来ており、惑星の軌道は測れないほどわずかに変わります。""",
 [('Eccentricity','離心率',r"e=1+\frac{r_pv_\infty^2}{\mu}"),
  ('Angle of the turn','曲がる角',r"\sin\frac{\delta}{2}=\frac1e"),
  ('Seen from the planet','惑星から見ると',r"|\mathbf v_\infty^{\rm out}|=|\mathbf v_\infty^{\rm in}|"),
  ('Seen from the Sun','太陽から見ると',r"\mathbf v=\mathbf V_p+\mathbf v_\infty"),
  ('Energy gained','得るエネルギー',r"\Delta\Bigl(\tfrac12v^2\Bigr)=\mathbf V_p\cdot\bigl(\mathbf v_\infty^{\rm out}-\mathbf v_\infty^{\rm in}\bigr)"),
  ('Change in velocity','速度の変化',r"|\Delta\mathbf v|=2v_\infty\sin\frac{\delta}{2}")],
 r'A spacecraft arriving at Jupiter on a Hohmann transfer from Earth moves at about 7.4 km/s, slower than Jupiter’s 13.07 km/s, so it meets the planet from ahead with \(v_\infty\approx5.6\) km/s. Passing at \(r_p=4R_J\) (\(\mu_J=1.26687\times10^8\ \mathrm{km^3/s^2}\), \(R_J=71492\) km), \(e=1.0708\) and \(\delta=138.1^\circ\). The velocity relative to Jupiter changes by \(2(5.6)\sin69.05^\circ=10.46\) km/s, and the heliocentric speed rises from \(13.07-5.6=7.47\) to 17.64 km/s: the specific energy grows by \(127.7\ \mathrm{km^2/s^2}\). Solar escape at Jupiter’s distance needs \(\sqrt2\times13.07=18.48\) km/s, so this spacecraft is still bound to the Sun, now on an orbit reaching far beyond Saturn.',
 r'地球からホーマン遷移で木星に到着する宇宙機の速さは約 7.4 km/s で、木星の 13.07 km/s より遅いので、前方から \(v_\infty\approx5.6\) km/s で木星に出会います。\(r_p=4R_J\)（\(\mu_J=1.26687\times10^8\ \mathrm{km^3/s^2}\)、\(R_J=71492\) km）を通ると、\(e=1.0708\)、\(\delta=138.1^\circ\) です。木星に対する速度は \(2(5.6)\sin69.05^\circ=10.46\) km/s 変わり、太陽中心の速さは \(13.07-5.6=7.47\) km/s から 17.64 km/s に上がります。比エネルギーは \(127.7\ \mathrm{km^2/s^2}\) 増えます。木星の距離で太陽系を脱出するには \(\sqrt2\times13.07=18.48\) km/s が必要なので、この宇宙機はまだ太陽に束縛されていますが、土星よりずっと遠くまで届く軌道に乗ります。',
 r'Patched conics: inside Jupiter’s sphere of influence only Jupiter pulls, outside only the Sun, and the planet moves in a straight line at its mean orbital speed during the few days of the encounter. The flyby is drawn in Jupiter’s orbital plane. Jupiter’s radiation belts make passes inside about \(4R_J\) dangerous for real spacecraft.',
 r'円錐曲線の接続による近似です。木星の影響圏の中では木星だけが、外では太陽だけが引き、数日間の遭遇の間、惑星は平均公転速度で直線上を動くものとします。フライバイは木星の公転面の中で描いています。木星の放射線帯のため、実際の宇宙機にとって約 \(4R_J\) より内側を通るのは危険です。',
 'Does a gravity assist break the conservation of energy?','スイングバイはエネルギー保存則を破るのですか？',
 r'No. In the planet’s frame the spacecraft’s energy is unchanged. In the Sun’s frame the spacecraft gains exactly what the planet loses; the planet is so massive that its speed changes by far less than anything measurable.',
 r'いいえ。惑星の座標系では宇宙機のエネルギーは変わりません。太陽の座標系では、宇宙機は惑星が失った分だけちょうど得ます。惑星はとても重いので、その速さの変化は測定できるどんな量よりもずっと小さくなります。',
 [p('vinf',r'Approach speed \(v_\infty\) (km/s)',r'接近速度 \(v_\infty\)（km/s）',1,15,0.1,5.6),p('phi',r'Approach direction (°, from \(\mathbf V_p\))',r'接近の向き（°、\(\mathbf V_p\) から）',0,359,1,180),p('rp',r'Periapsis \(r_p\) (Jupiter radii)',r'近点距離 \(r_p\)（木星半径）',1.1,30,0.1,4),p('side','Turn','曲がる向き',0,1,1,0)+[[['Anticlockwise','反時計回り'],['Clockwise','時計回り']]]])])
