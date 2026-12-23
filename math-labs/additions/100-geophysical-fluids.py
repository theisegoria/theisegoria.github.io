# Addition by hand: geophysical fluids (exec'd by build.py). Labs 1 and 3 are 3D.
add_expansion('geophysical-fluids','Geophysical fluids: rotation and the weather','地球流体：回転と天気',r"""The air and the oceans live on a spinning planet, and on the scales of weather that rotation matters more than almost anything else. Seen from the ground, moving air is pushed sideways by the Coriolis effect, so wind does not blow from high pressure to low pressure as common sense says it should: it blows along the isobars, round the lows and highs on a weather map.

The same rotation sets the size of ocean eddies and the time it takes a current to swing round. And the convection that drives storms is chaotic, which puts a limit on how far ahead the weather can be forecast.

These experiments put a puck on a spinning parabolic turntable, the laboratory model of the Earth, and watch it in the rotating frame and from the room; balance the pressure force against the Coriolis force on a weather map and release a parcel of air to see it find that balance; and follow Lorenz’s three-equation model of convection to its butterfly-shaped attractor, where two almost identical states part company.""",r"""大気と海は回転する惑星の上にあり、天気の大きさでは、その回転がほかの何よりも大きくものをいいます。地上から見ると、動く空気はコリオリ効果で横に押されるので、風は常識が言うように高気圧から低気圧へまっすぐには吹きません。等圧線に沿って、天気図の低気圧や高気圧のまわりを吹くのです。

同じ回転が、海の渦の大きさや、海流が向きを変えるのにかかる時間を決めます。そして嵐を動かす対流はカオス的で、それが天気をどこまで先まで予報できるかに限界を与えます。

ここでの実験では、地球の実験室モデルである回転する放物面のターンテーブルにパックを置き、回転系と部屋の両方から見ます。天気図の上で気圧の力とコリオリ力を釣り合わせ、空気塊を放してその釣り合いを見つける様子を追います。そして、ローレンツの 3 つの方程式からなる対流のモデルを、ほとんど同じ 2 つの状態が別れていく蝶の形のアトラクターまでたどります。""",'physics','Fluid dynamics (pressure, the equations of motion), classical mechanics (rotating frames), ordinary differential equations','流体力学（圧力、運動方程式）、古典力学（回転座標系）、常微分方程式','J. Marshall and R. A. Plumb · Atmosphere, Ocean and Climate Dynamics, with the MIT Weather in a Tank experiments','https://weathertank.mit.edu/',[
L('coriolis-turntable','1. The rotating turntable: Coriolis force and inertial circles','1. 回転するターンテーブル：コリオリ力と慣性円',
 r"""Spin a turntable anticlockwise at rate \(\Omega\) and slide a frictionless puck across it. From the room nothing happens that Newton would not expect, but a camera riding on the table sees two fictitious forces: the Coriolis force \(-2\boldsymbol\Omega\times\mathbf u\), at right angles to the motion, and the centrifugal force \(\Omega^2\mathbf r\), outwards. On a flat table both act and the path in the rotating frame is a complicated outward curl.

Try: Launch the puck on the flat table and then on the parabolic dish, and compare its paths in the rotating frame.

Give the table a parabolic surface \(h=\Omega^2r^2/2g\), the shape a liquid takes when it spins, and gravity down the slope cancels the centrifugal force exactly. Only the Coriolis force is left: the velocity turns to the right at the rate \(f=2\Omega\) without changing its size, and the puck runs round an inertial circle of radius \(U/f\) every \(2\pi/f\).

The Earth is the same: the planet has flattened until gravity balances the centrifugal force, so horizontal motion feels only the local vertical part of the rotation, \(f=2\Omega\sin\varphi\) at latitude \(\varphi\).""",
 r"""ターンテーブルを反時計回りに角速度 \(\Omega\) で回し、摩擦のないパックをすべらせます。部屋から見るとニュートンの予想どおりのことしか起こりませんが、テーブルに乗ったカメラには 2 つの見かけの力が見えます。運動に直角なコリオリ力 \(-2\boldsymbol\Omega\times\mathbf u\) と、外向きの遠心力 \(\Omega^2\mathbf r\) です。平らなテーブルでは両方がはたらき、回転系での経路は外へ巻いていく複雑な曲線になります。

試す：平らなテーブルと放物面の皿でパックを打ち出し、回転系での経路を比べてください。

テーブルの表面を、液体を回したときにできる放物面 \(h=\Omega^2r^2/2g\) にすると、斜面を下る重力が遠心力をちょうど打ち消します。残るのはコリオリ力だけで、速度は大きさを変えずに \(f=2\Omega\) の割合で右へ向きを変え、パックは \(2\pi/f\) ごとに半径 \(U/f\) の慣性円を回ります。

地球も同じです。惑星は重力が遠心力と釣り合うまで扁平になったので、水平な運動が感じるのは回転のうち鉛直な成分だけで、緯度 \(\varphi\) では \(f=2\Omega\sin\varphi\) です。""",
 [('Forces in the rotating frame','回転系での力',r"\frac{d\mathbf u}{dt}=-2\boldsymbol\Omega\times\mathbf u+\Omega^2\mathbf r-g\nabla h"),
  ('On the parabolic dish','放物面の上では',r"\begin{aligned}&h=\frac{\Omega^2r^2}{2g}\\&\Rightarrow\ \dot u=fv,\ \ \dot v=-fu,\quad f=2\Omega\end{aligned}"),
  ('Inertial circle','慣性円',r"R=\frac Uf,\quad T=\frac{2\pi}f"),
  ('On the Earth','地球の上では',r"f_\oplus=2\Omega_\oplus\sin\varphi")],
 r'On a table turning at \(\Omega=1.5\) rad/s, \(f=3\ \mathrm{s^{-1}}\): a puck launched at 15 cm/s runs round a circle of radius \(5\) cm every \(2.09\) s, twice per turn of the table. On the Earth, \(\Omega_\oplus=7.292\times10^{-5}\ \mathrm{s^{-1}}\), so at latitude \(45^\circ\) \(f=1.031\times10^{-4}\ \mathrm{s^{-1}}\): the inertial period is \(16.9\) hours, and a current of 10 m/s that nothing else pushes swings round a circle of radius \(97\) km.',
 r'\(\Omega=1.5\) rad/s で回るテーブルでは \(f=3\ \mathrm{s^{-1}}\) です。15 cm/s で打ち出したパックは \(2.09\) s ごとに半径 \(5\) cm の円を回り、テーブルが 1 回転する間に 2 周します。地球では \(\Omega_\oplus=7.292\times10^{-5}\ \mathrm{s^{-1}}\) なので、緯度 \(45^\circ\) では \(f=1.031\times10^{-4}\ \mathrm{s^{-1}}\) です。慣性周期は \(16.9\) 時間で、ほかに何も押さない 10 m/s の流れは半径 \(97\) km の円を描きます。',
 r'The dish is a paraboloid only for one rotation rate, here always the rate shown, and the cancellation is exact only for small slopes: at the rim the slope reaches \(\Omega^2R/g\), and corrections of that size squared are neglected. The puck has no friction and stops when it reaches the rim. On the Earth the horizontal part of the rotation, \(2\Omega\cos\varphi\), also acts, but only on vertical motion, which is weak in the weather.',
 r'皿が放物面になるのは 1 つの回転数についてだけで、ここでは常に表示中の回転数に合わせています。また打ち消し合いが厳密なのは傾きが小さいときだけです。縁では傾きが \(\Omega^2R/g\) に達し、その 2 乗程度の補正は無視しています。パックには摩擦がなく、縁に届くと止まります。地球では回転の水平成分 \(2\Omega\cos\varphi\) もはたらきますが、効くのは鉛直方向の運動に対してだけで、天気ではそれは弱いものです。',
 'Why do inertial circles turn clockwise in the northern hemisphere?','北半球で慣性円が時計回りなのはなぜですか？',
 r'The Earth turns anticlockwise seen from above the north pole, so the Coriolis force \(-2\boldsymbol\Omega\times\mathbf u\) points to the right of the motion. A velocity that keeps turning to the right goes round clockwise. In the southern hemisphere \(\sin\varphi<0\), the force is to the left, and the circles turn anticlockwise.',
 r'地球は北極の上から見て反時計回りに回っているので、コリオリ力 \(-2\boldsymbol\Omega\times\mathbf u\) は運動の右向きです。右へ曲がり続ける速度は時計回りに回ります。南半球では \(\sin\varphi<0\) で、力は左向きになり、円は反時計回りになります。',
 [c('dish','Surface','表面',0,1,1,0,[['Parabolic dish','放物面の皿'],['Flat table','平らなテーブル']]),p('Om',r'Rotation rate \(\Omega\) (rad/s)',r'回転の角速度 \(\Omega\)（rad/s）',0.5,3,0.05,1.5),p('r0',r'Launch radius \(r_0\) (cm)',r'打ち出す半径 \(r_0\)（cm）',0,20,0.5,10),p('U',r'Launch speed on the table \(U\) (cm/s)',r'テーブルに対する打ち出しの速さ \(U\)（cm/s）',0,40,0.5,15),p('alpha',r'Launch direction (°)',r'打ち出す向き（°）',0,355,5,90)]),
L('geostrophic-wind','2. Geostrophic balance: why the wind blows along the isobars','2. 地衡風の釣り合い：風が等圧線に沿って吹くわけ',
 r"""Air is pushed from high pressure towards low pressure by the force \(-\nabla p/\rho\) per unit mass. On a rotating planet, as soon as it starts to move the Coriolis force turns it to the right (in the northern hemisphere), and it keeps turning until the two forces point in opposite directions.

Try: Change the latitude and the pressure anomaly, then add surface friction and watch the wind turn across the isobars.

Then the wind blows at right angles to the pressure gradient, along the isobars, at the geostrophic speed \(|\nabla p|/\rho f\): closer isobars mean stronger wind. Round a low the air circles anticlockwise in the northern hemisphere and clockwise in the southern; Buys Ballot’s rule says that with the wind at your back the low is on your left (north) or right (south).

A parcel released from rest does not settle at once: it overshoots and oscillates about the balance with the inertial period \(2\pi/f\). The balance holds when the Rossby number \(U/fL\) is small, which fails near the equator where \(f\to0\). Near the ground friction slows the wind, the Coriolis force weakens with it, and the wind turns across the isobars into the low.""",
 r"""空気は、単位質量あたり \(-\nabla p/\rho\) の力で高圧から低圧へ押されます。回転する惑星では、動き出すとすぐにコリオリ力が空気を（北半球では）右へ曲げ、2 つの力が反対向きになるまで曲げ続けます。

試す：緯度と気圧の偏差を変えてください。次に地表の摩擦を加えて、風が等圧線を横切るようになるのを見てください。

すると風は気圧傾度に直角、つまり等圧線に沿って、地衡風速 \(|\nabla p|/\rho f\) で吹きます。等圧線が混んでいるほど風は強くなります。低気圧のまわりでは、空気は北半球で反時計回り、南半球で時計回りに回ります。バイス・バロットの法則では、風を背に受けると低気圧は左手（北半球）または右手（南半球）にあります。

静止状態から放した空気塊はすぐには落ち着かず、釣り合いを行き過ぎて、慣性周期 \(2\pi/f\) でそのまわりを振動します。この釣り合いはロスビー数 \(U/fL\) が小さいときに成り立ち、\(f\to0\) となる赤道付近では成り立ちません。地面近くでは摩擦が風を弱め、それとともにコリオリ力も弱まり、風は等圧線を横切って低気圧へ吹き込みます。""",
 [('Geostrophic balance','地衡風の釣り合い',r"\begin{aligned}&f\,\hat{\mathbf k}\times\mathbf u_g=-\frac1\rho\nabla p\\&\Rightarrow\ u_g=-\frac{1}{\rho f}\frac{\partial p}{\partial y},\ \ v_g=\frac{1}{\rho f}\frac{\partial p}{\partial x}\end{aligned}"),
  ('Wind speed','風速',r"|\mathbf u_g|=\frac{|\nabla p|}{\rho|f|}"),
  ('Rossby number','ロスビー数',r"\mathrm{Ro}=\frac{U}{fL}"),
  ('With surface friction','地表の摩擦があるとき',r"\begin{aligned}&f\hat{\mathbf k}\times\mathbf u+k\mathbf u=-\frac{\nabla p}{\rho}\\&\Rightarrow\ \tan\alpha=\frac kf\end{aligned}")],
 r'Isobars 4 hPa apart and 300 km apart give \(|\nabla p|=1.33\times10^{-3}\) Pa/m. At latitude \(45^\circ\) (\(f=1.031\times10^{-4}\ \mathrm{s^{-1}}\)) with \(\rho=1.2\ \mathrm{kg/m^3}\), the geostrophic wind is \(1.33\times10^{-3}/(1.2\times1.031\times10^{-4})=10.8\) m/s. For a system of size \(L=500\) km the Rossby number is \(0.21\), small enough for the balance to hold. The same gradient at \(10^\circ\) would need \(43.9\) m/s, and there the balance is no longer a good description. Surface friction \(k=3\times10^{-5}\ \mathrm{s^{-1}}\) at \(45^\circ\) turns the wind \(16^\circ\) across the isobars and slows it to \(10.3\) m/s.',
 r'4 hPa ごとの等圧線が 300 km 間隔なら \(|\nabla p|=1.33\times10^{-3}\) Pa/m です。緯度 \(45^\circ\)（\(f=1.031\times10^{-4}\ \mathrm{s^{-1}}\)）、\(\rho=1.2\ \mathrm{kg/m^3}\) では、地衡風は \(1.33\times10^{-3}/(1.2\times1.031\times10^{-4})=10.8\) m/s です。大きさ \(L=500\) km の系では、ロスビー数は \(0.21\) で、釣り合いが成り立つほど小さい値です。同じ傾度が \(10^\circ\) にあれば \(43.9\) m/s が必要になり、そこではもはや釣り合いはよい記述ではありません。緯度 \(45^\circ\) で地表の摩擦 \(k=3\times10^{-5}\ \mathrm{s^{-1}}\) があると、風は等圧線を \(16^\circ\) 横切り、\(10.3\) m/s に弱まります。',
 r'The map uses one value of \(f\) for the whole region (an f-plane), so the variation of \(f\) with latitude and the Rossby waves it causes are left out. Curved flow round a strong low also feels a centrifugal term (the gradient wind), which makes the real wind there weaker than geostrophic; the Rossby number in the readout says when this matters. Friction is a linear drag standing in for the turbulent boundary layer, whose wind turns with height in an Ekman spiral.',
 r'地図では領域全体で 1 つの \(f\) を使っています（f 平面）。そのため、緯度による \(f\) の変化と、それが生むロスビー波は含まれていません。強い低気圧のまわりの曲がった流れには遠心力の項（傾度風）もはたらき、実際の風はそこで地衡風より弱くなります。それが効くかどうかは、表示のロスビー数でわかります。摩擦は、乱流の境界層を線形の抵抗で置き換えたものです。実際の境界層では、風は高さとともにエクマンらせんを描いて向きを変えます。',
 'Why can weather maps of the tropics not be read like maps of middle latitudes?','熱帯の天気図を中緯度の天気図と同じように読めないのはなぜですか？',
 r'Near the equator \(f=2\Omega\sin\varphi\) is close to zero, so the Rossby number is large and the Coriolis force cannot balance the pressure force. Winds there are not tied to the isobars, and small pressure differences can drive strong flows directly from high to low pressure.',
 r'赤道付近では \(f=2\Omega\sin\varphi\) がほぼ 0 なので、ロスビー数が大きく、コリオリ力は気圧の力と釣り合えません。そこでは風は等圧線に縛られず、小さな気圧差でも高圧から低圧へ直接、強い流れが生じます。',
 [p('lat',r'Latitude \(\varphi\) (°)',r'緯度 \(\varphi\)（°）',-80,80,1,45),p('dp',r'Pressure anomaly \(\Delta p\) (hPa)',r'気圧の偏差 \(\Delta p\)（hPa）',5,40,1,16),p('k',r'Surface friction \(k\) (\(10^{-5}\ \mathrm{s^{-1}}\))',r'地表の摩擦 \(k\)（\(10^{-5}\ \mathrm{s^{-1}}\)）',0,10,0.5,0)]),
L('lorenz-convection','3. The Lorenz system: convection, chaos and the limits of forecasting','3. ローレンツ系：対流、カオス、予報の限界',
 r"""A layer of fluid heated from below conducts heat quietly until the temperature difference, measured by the Rayleigh number, passes a critical value; then it overturns in rolls. In 1963 Edward Lorenz kept only three numbers from the equations of this convection: \(x\), how fast the rolls turn; \(y\), the temperature difference between rising and sinking fluid; and \(z\), how far the vertical temperature profile is distorted.

Try: Raise the Rayleigh ratio from below 1 to 28, and watch rest give way to steady rolls and then to chaos.

With \(\rho\) the Rayleigh number over its critical value, rest is stable for \(\rho<1\); at \(\rho=1\) it gives way to steady rolls turning one way or the other, the fixed points \(C_\pm\); at the Hopf value \(\rho_H\) these too become unstable, and for \(\sigma=10\), \(\beta=8/3\), \(\rho=28\) the solution wanders for ever on a butterfly-shaped strange attractor, the rolls reversing at irregular moments.

Volumes in \((x,y,z)\) shrink at the constant rate \(\sigma+1+\beta\), yet nearby solutions separate like \(e^{\lambda t}\) with \(\lambda\approx0.906\). That combination, contraction onto a thin set with stretching along it, is chaos, and it is why a weather forecast, however good its model, loses track of the real atmosphere after a finite time.""",
 r"""下から温められた流体の層は、温度差（レイリー数で測ります）が臨界値を超えるまでは静かに熱を伝導しますが、超えるとロールを巻いて対流を始めます。1963 年、エドワード・ローレンツは、この対流の方程式から 3 つの数だけを残しました。ロールが回る速さ \(x\)、上昇する流体と下降する流体の温度差 \(y\)、鉛直方向の温度分布のゆがみ \(z\) です。

試す：レイリー数の比を 1 より小さい値から 28 まで上げて、静止が定常なロールに、そしてカオスに変わるのを見てください。

レイリー数をその臨界値で割ったものを \(\rho\) とすると、\(\rho<1\) では静止状態が安定です。\(\rho=1\) で静止状態はどちらかの向きに回る定常なロール、つまり固定点 \(C_\pm\) に道を譲ります。ホップ分岐点 \(\rho_H\) でこれらも不安定になり、\(\sigma=10\)、\(\beta=8/3\)、\(\rho=28\) では解は蝶の形のストレンジ・アトラクターの上をいつまでもさまよい、ロールは不規則な瞬間に向きを変えます。

\((x,y,z)\) の体積は一定の割合 \(\sigma+1+\beta\) で縮みますが、近い解どうしは \(\lambda\approx0.906\) で \(e^{\lambda t}\) のように離れていきます。薄い集合への収縮と、その上での引き伸ばしの組み合わせがカオスであり、どんなによいモデルを使っても、天気予報が有限の時間で現実の大気を見失うのはこのためです。""",
 [('Lorenz’s equations','ローレンツの方程式',r"\begin{aligned}\dot x&=\sigma(y-x)\\\dot y&=x(\rho-z)-y\\\dot z&=xy-\beta z\end{aligned}"),
  ('Steady rolls','定常なロール',r"C_\pm=\bigl(\pm\sqrt{\beta(\rho-1)},\ \pm\sqrt{\beta(\rho-1)},\ \rho-1\bigr)"),
  ('Hopf value','ホップ分岐点',r"\rho_H=\frac{\sigma(\sigma+\beta+3)}{\sigma-\beta-1}"),
  ('Shrinking volumes','体積の縮み',r"\nabla\cdot\mathbf F=-(\sigma+1+\beta)"),
  ('Growing separation','広がるずれ',r"|\delta(t)|\approx|\delta_0|e^{\lambda t}")],
 r'For \(\sigma=10\), \(\beta=8/3\), \(\rho=28\): \(C_\pm=(\pm8.485,\pm8.485,27)\), and \(\rho_H=10\times15.667/6.333=24.74\), so both steady rolls are unstable. A volume of initial states shrinks by \(e^{-13.67}=1.2\times10^{-6}\) in one time unit. An error of \(10^{-5}\) grows to \(1\), the size of a typical difference between weather states, in about \(\ln(10^5)/0.906=12.7\) time units, and making the initial error ten times smaller adds only \(\ln10/0.906=2.5\).',
 r'\(\sigma=10\)、\(\beta=8/3\)、\(\rho=28\) では \(C_\pm=(\pm8.485,\pm8.485,27)\)、\(\rho_H=10\times15.667/6.333=24.74\) なので、2 つの定常なロールはどちらも不安定です。初期状態の体積は 1 時間単位で \(e^{-13.67}=1.2\times10^{-6}\) 倍に縮みます。\(10^{-5}\) の誤差は、およそ \(\ln(10^5)/0.906=12.7\) 時間単位で、天気の状態どうしの典型的な違いの大きさである \(1\) に育ち、初期誤差を 10 分の 1 にしても延びるのは \(\ln10/0.906=2.5\) だけです。',
 r'Three modes are a drastic truncation: real convection at \(\rho=28\) is not chaotic in this way, and the Lorenz equations are a caricature that captured a general truth rather than a model of any particular flow. The Lyapunov exponent is computed from the linearized equations over 150 time units, so it varies by a few hundredths with the starting point. Between \(\rho\approx24.06\) and \(24.74\) chaos and steady rolls coexist, and which one appears depends on where the solution starts.',
 r'3 つのモードだけというのは大胆な切り捨てです。\(\rho=28\) の実際の対流がこのようにカオス的になるわけではなく、ローレンツ方程式は特定の流れのモデルというより、一般的な真実をとらえた戯画です。リアプノフ指数は線形化した方程式を 150 時間単位にわたって追って計算しているので、出発点によって 100 分の数程度ばらつきます。\(\rho\approx24.06\) と \(24.74\) の間ではカオスと定常なロールが共存し、どちらが現れるかは解の出発点によります。',
 'If volumes shrink, why do nearby solutions not come together?','体積が縮むのに、近い解どうしが近づかないのはなぜですか？',
 r'The shrinking is not the same in every direction. Along the attractor a small displacement is stretched by \(e^{\lambda t}\), while across it displacements are squeezed much faster, so the total volume still falls at the rate \(\sigma+1+\beta\). The attractor is the thin, endlessly folded set that is left.',
 r'縮み方はどの方向でも同じではありません。アトラクターに沿った小さなずれは \(e^{\lambda t}\) で引き伸ばされ、アトラクターを横切る方向のずれはそれよりずっと速く押しつぶされるので、全体の体積はやはり \(\sigma+1+\beta\) の割合で減ります。アトラクターは、そうして残る、薄く限りなく折りたたまれた集合です。',
 [p('rho',r'Rayleigh ratio \(\rho\)',r'レイリー数の比 \(\rho\)',0.5,50,0.1,28),p('sigma',r'Prandtl number \(\sigma\)',r'プラントル数 \(\sigma\)',4,20,0.1,10),p('sep',r'Initial separation \(\log_{10}|\delta_0|\)',r'初期のずれ \(\log_{10}|\delta_0|\)',-10,-1,1,-5)])])
