# Addition by hand: black holes (exec'd by build.py). Lab 1 is 3D.
add_expansion('black-holes','Black holes: Schwarzschild orbits, horizons and Hawking radiation','ブラックホール：シュワルツシルト軌道・地平線・ホーキング放射',r"""A black hole is a region from which nothing, not even light, can climb back out, and outside a non-rotating one the whole geometry is fixed by a single number, the mass \(M\). Within that one solution of Einstein’s equations, Schwarzschild’s, lie effects with no Newtonian counterpart.

Orbits do not close but swing round, and close in they stop being possible at all: inside six gravitational radii no circular orbit is stable, which sets the inner edge of every accretion disc. At one and a half times the horizon radius light itself can circle the hole, and rays that pass inside that photon sphere are swallowed, so the hole casts a shadow two and a half times wider than its horizon, the dark disc the Event Horizon Telescope photographed. And when quantum fields are added the horizon glows: a black hole radiates like a body at a temperature inversely proportional to its mass, and slowly evaporates.

These experiments send a particle round the hole along the exact geodesics, ray-trace the image a distant observer sees, and follow the Hawking temperature and lifetime across thirty-five orders of magnitude in mass.""",r"""ブラックホールは、光でさえも這い上がって出てこられない領域で、回転していないブラックホールの外側の幾何は、ただ一つの数、質量 \(M\) で完全に決まります。アインシュタイン方程式のその一つの解、シュワルツシルト解の中に、ニュートン力学には対応のない効果があります。

軌道は閉じずに回り込み、近くでは軌道そのものが成り立たなくなります。重力半径の 6 倍より内側には安定な円軌道がなく、これがあらゆる降着円盤の内縁を決めます。地平線の半径の 1.5 倍のところでは光そのものがブラックホールを周回でき、その光子球の内側を通る光線は飲み込まれます。そのためブラックホールは地平線の 2.5 倍以上の幅の影を落とします。イベント・ホライズン・テレスコープが撮影した暗い円盤がそれです。さらに量子場を加えると地平線は光ります。ブラックホールは質量に反比例する温度の物体のように放射し、ゆっくり蒸発します。

ここでの実験では、厳密な測地線に沿って粒子をブラックホールのまわりに送り、遠くの観測者が見る像を光線追跡で描き、質量の 35 桁にわたってホーキング温度と寿命を追います。""",'physics',r'General relativity (the Schwarzschild metric and geodesics), Newtonian orbits and effective potentials, blackbody radiation',r'一般相対性理論（シュワルツシルト計量と測地線）、ニュートン力学の軌道と有効ポテンシャル、黒体放射','D. Tong · General Relativity (University of Cambridge lecture notes)','https://www.damtp.cam.ac.uk/user/tong/gr.html',[
L('bh-orbits','1. Orbits: the effective potential and the innermost stable orbit','1. 軌道：有効ポテンシャルと最内安定円軌道',
 r"""A particle falling freely around a Schwarzschild black hole conserves two quantities, its energy \(E\) and angular momentum \(L\) per unit mass, and its radial motion is then a one-dimensional problem: \((dr/d\tau)^2=E^2-V(r)\) with the effective potential \(V=(1-2M/r)(1+L^2/r^2)\), in units where \(G=c=1\). Newton’s potential has the same centrifugal barrier, but general relativity adds a term \(-2ML^2/r^3\) that wins at small radius and pulls the barrier down.

Try: Drag the release point, change \(L\), and watch the rosette tighten into a whirl and then a plunge.

So orbits do not close: the radial and angular periods differ and the ellipse turns a little each time, by \(6\pi M^2/L^2\) per orbit when the field is weak and by far more near the hole. Below \(L=\sqrt{12}\,M\) the potential has no well at all, and the last stable circular orbit, at \(r=6M\), marks where gas in a disc stops orbiting and plunges. Just above the threshold the particle can circle several times near the unstable orbit before swinging out again, a zoom-whirl orbit.""",
 r"""シュワルツシルト・ブラックホールのまわりを自由落下する粒子は、単位質量あたりのエネルギー \(E\) と角運動量 \(L\) の 2 つを保存し、動径方向の運動は 1 次元の問題になります。\(G=c=1\) の単位で \((dr/d\tau)^2=E^2-V(r)\)、有効ポテンシャルは \(V=(1-2M/r)(1+L^2/r^2)\) です。ニュートンのポテンシャルにも同じ遠心力の障壁がありますが、一般相対性理論は \(-2ML^2/r^3\) という項を加え、それが小さな半径で勝って障壁を引き下げます。

試す：放す点をドラッグし、\(L\) を変えて、ばら模様がうず巻きになり、そして落ち込むまでを見てください。

そのため軌道は閉じません。動径方向と角度方向の周期が異なり、楕円は 1 周ごとに少しずつ回ります。場が弱いときは 1 周あたり \(6\pi M^2/L^2\) ですが、ブラックホールの近くではそれよりはるかに大きくなります。\(L=\sqrt{12}\,M\) より下ではポテンシャルにくぼみがなくなり、\(r=6M\) にある最後の安定な円軌道は、円盤のガスが回るのをやめて落ち込み始める場所を示します。しきい値のすぐ上では、粒子は不安定な軌道の近くで何周も回ってから再び外へ振れることがあり、これをズーム・ホワール軌道と呼びます。""",
 [('Radial motion','動径方向の運動',r"\Bigl(\frac{dr}{d\tau}\Bigr)^2=E^2-\Bigl(1-\frac{2M}{r}\Bigr)\Bigl(1+\frac{L^2}{r^2}\Bigr)"),
  ('Shape of the orbit','軌道の形',r"\begin{aligned}\frac{d^2u}{d\varphi^2}+u&=\frac{M}{L^2}+3Mu^2\\[4pt]u&=\frac1r\end{aligned}"),
  ('Circular orbits','円軌道',r"r_{\rm circ}=\frac{L^2}{2M}\Bigl(1\pm\sqrt{1-\frac{12M^2}{L^2}}\Bigr)"),
  ('Innermost stable orbit','最内安定円軌道',r"r_{\rm ISCO}=6M")],
 r'With \(L=4M\) the circular orbits sit at \(12M\) (stable) and \(4M\) (unstable), where the barrier top is exactly \(V=1\). Released at rest in \(r\) at \(r_0=8M\), the particle has \(E^2=0.9375\), \(E=0.9682\): it swings out to \(20.94M\) and back, and each periapsis comes \(161.2^\circ\) later than the last, against the weak-field estimate \(67.5^\circ\). At the innermost stable orbit, \(L=\sqrt{12}\,M\) and \(E=\sqrt{8/9}=0.9428\), so gas that spirals down to it has radiated 5.7% of its rest energy.',
 r'\(L=4M\) のとき、円軌道は \(12M\)（安定）と \(4M\)（不安定）にあり、障壁の頂上はちょうど \(V=1\) です。\(r_0=8M\) で動径方向に静止させて放すと、粒子は \(E^2=0.9375\)、\(E=0.9682\) をもち、\(20.94M\) まで振れて戻ってきます。近点は 1 回ごとに前回より \(161.2^\circ\) 先に来て、弱い場の見積もり \(67.5^\circ\) と比べられます。最内安定円軌道では \(L=\sqrt{12}\,M\)、\(E=\sqrt{8/9}=0.9428\) なので、そこまでらせんを描いて降りてきたガスは静止エネルギーの 5.7% を放射しています。',
 r'Distances are in units of \(GM/c^2\), 1.48 km for the Sun, and \(r\) is the Schwarzschild radial coordinate, defined by the area of a sphere, not a distance measured inward. The particle is a test body that does not radiate; a real orbiting body loses energy to gravitational waves and slowly spirals in. The animation runs at a uniform rate in the particle’s proper time.',
 r'距離は \(GM/c^2\)（太陽では 1.48 km）を単位とし、\(r\) は内向きに測った距離ではなく、球面の面積で定義したシュワルツシルトの動径座標です。粒子は放射しない試験物体です。実際に周回する物体は重力波としてエネルギーを失い、ゆっくりらせんを描いて落ち込みます。アニメーションは粒子の固有時について一定の速さで進みます。',
 'Why can there be no stable circular orbit closer than six gravitational radii?','重力半径の 6 倍より内側に安定な円軌道がありえないのはなぜですか？',
 r'A circular orbit is stable only at a minimum of the effective potential. The relativistic term \(-2ML^2/r^3\) deepens the potential at small \(r\), and as \(L\) falls the minimum and the maximum approach and merge at \(L=\sqrt{12}\,M\), \(r=6M\). Closer in there are only maxima, so the slightest push sends the body inward.',
 r'円軌道が安定なのは、有効ポテンシャルの極小にあるときだけです。相対論的な項 \(-2ML^2/r^3\) は小さな \(r\) でポテンシャルを深くし、\(L\) が小さくなると極小と極大が近づいて、\(L=\sqrt{12}\,M\)、\(r=6M\) で一つになります。それより内側には極大しかないので、ほんの少し押されただけで物体は内側へ落ちていきます。',
 [p('L',r'Angular momentum \(L/M\)',r'角運動量 \(L/M\)',3,6,0.01,4),p('r0',r'Release radius \(r_0/M\)',r'放す半径 \(r_0/M\)',3,30,0.1,8)]),
L('bh-shadow','2. The photon sphere and the shadow','2. 光子球と影',
 r"""Light follows the same geometry with no rest mass: its orbit equation is \(d^2u/d\varphi^2+u=3Mu^2\) and its only parameter is the impact parameter \(b\), the distance by which the ray would miss the center if it went straight. The effective potential for light, \((1-2M/r)/r^2\), has a single peak at \(r=3M\), the photon sphere, where light can circle the hole on an unstable orbit.

Try: Drag the probe ray toward \(b_c\) and widen the field of view.

A ray with \(b\) just above the critical value \(b_c=3\sqrt3\,M\) skims the photon sphere, winds around it as many times as it likes, and escapes; a ray with \(b<b_c\) crosses it and falls through the horizon. Looking at the hole from far away, every direction within an angle \(b_c/D\) of the center therefore leads to the horizon and shows nothing: that black disc is the shadow, and around it the whole sky is repeated in ever thinner rings, each made by light that went once more around. Because the size of the shadow and its rings depends almost only on the mass, measuring it weighs the hole.""",
 r"""静止質量のない光も同じ幾何に従います。軌道の方程式は \(d^2u/d\varphi^2+u=3Mu^2\) で、パラメータは衝突パラメータ \(b\)、つまり光線がまっすぐ進んだとしたら中心をはずれる距離だけです。光に対する有効ポテンシャル \((1-2M/r)/r^2\) は \(r=3M\) にただ一つの山をもち、そこが光子球で、光は不安定な軌道でブラックホールを周回できます。

試す：探る光線を \(b_c\) へ近づけ、視野を広げてみてください。

臨界値 \(b_c=3\sqrt3\,M\) をわずかに上回る \(b\) の光線は光子球をかすめ、好きなだけ何周も回ってから逃げます。\(b<b_c\) の光線は光子球を越えて地平線を通って落ちます。そのため、遠くからブラックホールを見ると、中心から角度 \(b_c/D\) 以内のすべての方向は地平線につながり、何も見えません。この黒い円盤が影で、そのまわりには空全体がしだいに細くなる輪として繰り返し現れます。輪はどれも、光がもう 1 周余分に回ってできたものです。影とその輪の大きさはほとんど質量だけで決まるので、それを測ることはブラックホールの重さを量ることになります。""",
 [('Path of a light ray','光線の軌道',r"\frac{d^2u}{d\varphi^2}+u=3Mu^2"),
  ('Deflection angle','曲がりの角度',r"\alpha(b)=2\int_0^{u_0}\frac{du}{\sqrt{b^{-2}-u^2+2Mu^3}}-\pi"),
  ('Critical impact parameter','臨界衝突パラメータ',r"b_c=3\sqrt3\,M"),
  ('Deflection near the critical ray','臨界光線の近くでの曲がり',r"\begin{aligned}\alpha\simeq{}&-\ln\Bigl(\frac{b}{b_c}-1\Bigr)\\&{}+\ln\bigl[216(7-4\sqrt3)\bigr]-\pi\end{aligned}")],
 r'A ray with \(b=6M\) comes within \(4.453M\) of the center and is turned through 1.719 rad, \(98.5^\circ\); the weak-field formula \(4M/b\) would give only \(38^\circ\). At \(b=1.0001\,b_c\) the deflection is 8.81 rad, nearly one and a half extra turns. For M87*, with \(M=6.5\times10^{9}\) solar masses at 16.8 Mpc, the shadow diameter \(2b_c\) subtends 39.7 microarcseconds; the Event Horizon Telescope measured a ring of \(42\pm3\). For Sagittarius A*, \(4.0\times10^{6}\) solar masses at 8.28 kpc, the prediction is 49.6, against a measured \(51.8\pm2.3\).',
 r'\(b=6M\) の光線は中心から \(4.453M\) まで近づき、1.719 rad、つまり \(98.5^\circ\) 曲げられます。弱い場の式 \(4M/b\) では \(38^\circ\) にしかなりません。\(b=1.0001\,b_c\) では曲がり角は 8.81 rad で、余分に 1.5 周近く回ります。16.8 Mpc 先にある \(M=6.5\times10^{9}\) 太陽質量の M87* では、影の直径 \(2b_c\) の見かけの大きさは 39.7 マイクロ秒角で、イベント・ホライズン・テレスコープは \(42\pm3\) の輪を測りました。8.28 kpc 先の \(4.0\times10^{6}\) 太陽質量のいて座 A* では、予測は 49.6 で、測定値は \(51.8\pm2.3\) です。',
 r'The image is drawn for an observer at \(r=100M\) with deflection angles computed for an observer at infinity, which neglects corrections of order \(2M/r\), and for a sky infinitely far away with no light from gas near the hole; the bright rings in real images come from hot plasma orbiting close to the photon sphere, and they sit slightly outside the shadow edge. The hole does not rotate; spin flattens one side of the shadow and shifts it sideways, while changing its size by only a few percent. The image is drawn in units of \(M\) in the observer’s plane, so its size on the sky is these numbers divided by the distance.',
 r'像は \(r=100M\) の観測者について、無限遠の観測者に対する曲がり角を使って描いていて、\(2M/r\) 程度の補正は省いています。空は無限に遠く、ブラックホールの近くのガスからの光は含めていません。実際の画像の明るい輪は光子球の近くを回る高温のプラズマから来ていて、影の縁のわずかに外側にあります。ブラックホールは回転していないとしています。回転は影の片側を平らにして横へずらしますが、大きさは数 % しか変えません。像は観測者の面の中で \(M\) を単位として描いているので、空での大きさはこの数を距離で割ったものです。',
 'Why is the shadow larger than the horizon?','影が地平線より大きいのはなぜですか？',
 r'The shadow is set not by the horizon but by the photon sphere. Any ray aimed with impact parameter below \(3\sqrt3\,M\), about 2.6 horizon radii, is bent inside \(r=3M\) and must then fall in, so the dark region on the sky has that larger radius.',
 r'影を決めるのは地平線ではなく光子球です。衝突パラメータが \(3\sqrt3\,M\)、つまり地平線の半径の約 2.6 倍より小さい光線は、\(r=3M\) の内側へ曲げられ、そのあとは落ちるしかないので、空の暗い領域はそれだけ大きな半径をもちます。',
 [p('b',r'Probe ray impact parameter \(b/M\)',r'探る光線の衝突パラメータ \(b/M\)',2,20,0.01,6),p('fov',r'Field of view, half-width (\(M\))',r'視野の半幅（\(M\)）',8,40,1,16)]),
L('bh-hawking','3. Hawking temperature and evaporation','3. ホーキング温度と蒸発',
 r"""Classically a black hole only absorbs. Hawking found in 1974 that quantum fields near a horizon make it radiate as a black body at the temperature \(T_H=\hbar c^3/8\pi GMk_B\), inversely proportional to the mass. For any star-sized hole this is absurdly cold, 62 nanokelvin for the Sun’s mass, far below the 2.7 K of the cosmic background, so such holes grow.

Try: Drag the mass across thirty-five orders of magnitude, from a mountain to a galaxy core, and press Play to follow one hole to its end.

Small holes are hot, and radiating makes them smaller and hotter still: a black hole has negative heat capacity. Applying the Stefan-Boltzmann law to the horizon area gives a power falling as \(1/M^2\), and integrating \(dM/dt\propto-1/M^2\) gives a lifetime growing as \(M^3\) and a mass that, after holding nearly steady for most of the lifetime, plunges to zero in a final burst. The same reasoning gives a black hole an entropy, one quarter of its horizon area in Planck units.""",
 r"""古典的には、ブラックホールは吸収するだけです。ホーキングは 1974 年に、地平線の近くの量子場によって、ブラックホールが質量に反比例する温度 \(T_H=\hbar c^3/8\pi GMk_B\) の黒体として放射することを見いだしました。恒星ほどの大きさのブラックホールでは、これはとてつもなく冷たく、太陽の質量では 62 ナノケルビンで、宇宙背景放射の 2.7 K よりはるかに低いので、そのようなブラックホールは成長します。

試す：質量を山ひとつから銀河の中心まで 35 桁にわたってドラッグし、再生を押して一つのブラックホールを最期まで追ってください。

小さなブラックホールは熱く、放射するとさらに小さく、さらに熱くなります。ブラックホールの比熱は負なのです。地平線の面積にシュテファン・ボルツマンの法則を当てはめると、出力は \(1/M^2\) のように減り、\(dM/dt\propto-1/M^2\) を積分すると、寿命は \(M^3\) のように増えます。質量は寿命のほとんどの間ほぼ一定に保たれたあと、最後の爆発で 0 まで急落します。同じ考え方から、ブラックホールにはエントロピーがあり、それはプランク単位で地平線の面積の 4 分の 1 になります。""",
 [('Hawking temperature','ホーキング温度',r"\begin{aligned}T_H&=\frac{\hbar c^3}{8\pi GMk_B}\\&\approx6.17\times10^{-8}\,\mathrm K\,\frac{M_\odot}{M}\end{aligned}"),
  ('Radiated power','放射の出力',r"P=\frac{\hbar c^6}{15360\pi G^2M^2}"),
  ('Lifetime','寿命',r"t_{\rm ev}=\frac{5120\pi G^2M^3}{\hbar c^4}"),
  ('Mass over time','質量の時間変化',r"M(t)=M_0\Bigl(1-\frac{t}{t_{\rm ev}}\Bigr)^{1/3}")],
 r'A hole of one solar mass has \(T_H=6.17\times10^{-8}\) K and would take \(2.1\times10^{67}\) years to evaporate. One of \(10^{12}\) kg, a small mountain, has a horizon \(1.5\times10^{-15}\) m across, about the size of a proton, a temperature of \(1.23\times10^{11}\) K, radiates 356 MW and lives \(2.7\times10^{12}\) years. The temperature equals that of the cosmic background at \(4.5\times10^{22}\) kg, about two thirds of the Moon’s mass. A hole that started with \(1.7\times10^{11}\) kg in the early universe ends now; in its last second it releases \(2\times10^{22}\) J from its remaining \(2.3\times10^{5}\) kg.',
 r'1 太陽質量のブラックホールは \(T_H=6.17\times10^{-8}\) K で、蒸発には \(2.1\times10^{67}\) 年かかります。小さな山ほどの \(10^{12}\) kg のブラックホールは、地平線の直径が \(1.5\times10^{-15}\) m で陽子ほどの大きさ、温度は \(1.23\times10^{11}\) K で、356 MW を放射し、\(2.7\times10^{12}\) 年生きます。温度が宇宙背景放射と等しくなるのは \(4.5\times10^{22}\) kg、月の質量の約 3 分の 2 です。初期宇宙で \(1.7\times10^{11}\) kg で生まれたブラックホールは、ちょうどいま最期を迎えます。最後の 1 秒には、残りの \(2.3\times10^{5}\) kg から \(2\times10^{22}\) J を放出します。',
 r'The power and lifetime use Hawking’s simplest estimate, photons alone emitted as from a perfect black body. Including gravitons and neutrinos, the true gray-body emission factors and, for hot holes, the emission of heavier particles shortens the lifetimes by a factor of ten or more (Page, 1976), so the hole that ends today started nearer \(5\times10^{11}\) kg. No Hawking radiation has been observed: for any astrophysical hole it is far too faint.',
 r'出力と寿命には、光子だけが完全な黒体として放射されるという、ホーキングのいちばん簡単な見積もりを使っています。重力子やニュートリノ、本当の灰色体の放射係数、熱いブラックホールではより重い粒子の放射を含めると、寿命は 10 分の 1 以下に縮みます（ペイジ、1976 年）。そのため、いま最期を迎えるブラックホールの最初の質量は \(5\times10^{11}\) kg に近くなります。ホーキング放射はまだ観測されていません。天体のブラックホールでは、あまりにも弱すぎるからです。',
 'Why does a black hole get hotter as it loses mass?','ブラックホールが質量を失うと熱くなるのはなぜですか？',
 r'Its temperature is set by the surface gravity of the horizon, which grows as the hole shrinks: \(T_H\propto1/M\). Radiating removes mass, which raises the temperature, which increases the radiation. This negative heat capacity makes evaporation a runaway that ends in a burst.',
 r'温度は地平線の表面重力で決まり、表面重力はブラックホールが縮むほど大きくなります。\(T_H\propto1/M\) です。放射すると質量が減り、温度が上がり、放射がさらに増えます。この負の比熱のために、蒸発は爆発で終わる暴走になります。',
 [p('lm',r'Mass \(\log_{10}(M/\mathrm{kg})\)',r'質量 \(\log_{10}(M/\mathrm{kg})\)',5,40,0.05,30.3)])])
