
# Addition by hand: electromagnetic waves in matter, Fresnel, dispersion and skin depth (exec'd by build.py). Lab 1 is 3D.
add_expansion('em-waves-in-media','Electromagnetic waves in matter: Fresnel, dispersion and skin depth','物質中の電磁波：フレネル・分散・表皮深さ',r"""Light in matter is a wave that drives every charge it meets, and everything optics knows about glass, water and metal comes from how those charges answer back. In a transparent dielectric the bound electrons oscillate a little behind the field and reradiate, and the sum of their wavelets with the incident wave is a wave that travels more slowly, at \(c/n\) with \(n=\sqrt{\varepsilon_r}\).

Where two media meet, Maxwell's equations require the tangential parts of \(\mathbf E\) and \(\mathbf H\) to match on both sides; that one requirement gives the law of reflection, Snell's law and the Fresnel equations for how much is reflected, which depends on the polarization and vanishes for p light at Brewster's angle, while beyond the critical angle all of it is reflected.

The response is not instantaneous, so \(n\) depends on frequency: a bound electron is a damped oscillator with a resonance \(\omega_0\), and the Lorentz model makes \(\varepsilon(\omega)=1+\omega_p^2/(\omega_0^2-\omega^2-i\gamma\omega)\) complex, its real part giving the index and its imaginary part absorption, with the two tied together by causality through the Kramers–Kronig relations.

In a metal the electrons are free, \(\omega_0=0\), and \(\varepsilon\) is negative below the plasma frequency \(\omega_p\): a wave cannot propagate, dies within a skin depth, and is reflected, which is why metals shine, and why above \(\omega_p\), in the ultraviolet, they turn transparent.

These experiments reflect a laser from a glass block with its field drawn on the beams, drive a bound electron through its resonance while the index and absorption are plotted beside it, and follow the skin depth and reflectance of copper, aluminum and sodium from radio waves to the ultraviolet.""",r"""物質の中の光は、出会うすべての電荷を揺さぶる波であり、ガラスや水や金属について光学が知っていることはすべて、それらの電荷がどう応えるかから生まれます。透明な誘電体では束縛電子が場より少し遅れて振動して再放射し、その素元波と入射波の和が、ゆっくり進む波、すなわち \(n=\sqrt{\varepsilon_r}\) として速さ \(c/n\) の波になります。

二つの媒質が接するところでは、マクスウェル方程式により \(\mathbf E\) と \(\mathbf H\) の接線成分が両側で一致しなければなりません。このただ一つの要請から、反射の法則、スネルの法則、そしてどれだけ反射されるかを与えるフレネルの式が出てきます。反射は偏光によって異なり、p 偏光ではブルースター角で 0 になり、臨界角を超えるとすべてが反射されます。

応答は瞬間的ではないので、\(n\) は周波数によります。束縛電子は共鳴 \(\omega_0\) をもつ減衰振動子で、ローレンツ模型では \(\varepsilon(\omega)=1+\omega_p^2/(\omega_0^2-\omega^2-i\gamma\omega)\) が複素数になり、実部が屈折率を、虚部が吸収を与え、両者は因果律によってクラマース・クローニッヒの関係で結ばれています。

金属では電子は自由で \(\omega_0=0\) となり、プラズマ周波数 \(\omega_p\) より下では \(\varepsilon\) が負になります。波は伝わることができず、表皮深さの中で消え、反射されます。金属が光るのはそのためで、\(\omega_p\) より上の紫外では金属は透明になります。

ここでの実験では、光線の上に電場を描いたレーザー光をガラスのブロックで反射させ、束縛電子をその共鳴を通して駆動しながら横に屈折率と吸収を描き、銅、アルミニウム、ナトリウムの表皮深さと反射率を電波から紫外まで追います。""",'physics','Electromagnetism (Maxwell equations, plane waves), fields in matter (permittivity, boundary conditions), complex numbers, the damped driven oscillator','電磁気学（マクスウェル方程式、平面波）、物質中の場（誘電率、境界条件）、複素数、減衰のある強制振動','MIT OpenCourseWare · 8.07 Electromagnetism II (Fall 2012)','https://ocw.mit.edu/courses/8-07-electromagnetism-ii-fall-2012/',[
L('emw-fresnel','1. Reflection and refraction: the Fresnel equations','1. 反射と屈折：フレネルの式',
 r"""A laser beam in a medium of index \(n_1\) strikes the flat face of a block of index \(n_2\). The reflected beam leaves at the same angle, the transmitted beam bends by Snell's law \(n_1\sin\theta_i=n_2\sin\theta_t\), and the thickness of each beam shows its share of the power.

Try: Drag the gold source to change the angle.

How much is reflected comes from matching the tangential fields at the surface, and the answer depends on the polarization. For s light, whose field is perpendicular to the plane of incidence, \(r_s=(n_1\cos\theta_i-n_2\cos\theta_t)/(n_1\cos\theta_i+n_2\cos\theta_t)\); for p light, whose field lies in that plane, \(r_p=(n_2\cos\theta_i-n_1\cos\theta_t)/(n_2\cos\theta_i+n_1\cos\theta_t)\). The thin waves drawn along the beams are those fields with their true amplitudes and signs: going into a denser medium the reflected s wave is flipped.

\(r_p\) passes through zero at Brewster's angle \(\tan\theta_B=n_2/n_1\), where the reflected and refracted beams are at right angles and the dipoles in the glass, oscillating along the would-be reflected beam, cannot radiate that way; the reflection from water or a road at that angle is pure s light, and polarizing sunglasses remove it.

Make \(n_1>n_2\) and past the critical angle \(\sin\theta_c=n_2/n_1\) Snell's law has no solution: both reflectances are exactly one, the field leaks a fraction of a wavelength into the second medium as an evanescent wave, and the reflected wave returns with a phase shift that differs between s and p. The graph beside the scene plots \(R_s\) and \(R_p\) for every angle.""",
 r"""屈折率 \(n_1\) の媒質の中のレーザー光が、屈折率 \(n_2\) のブロックの平らな面に当たります。反射光は同じ角度で出ていき、透過光はスネルの法則 \(n_1\sin\theta_i=n_2\sin\theta_t\) に従って曲がり、それぞれの光線の太さは光の強さの配分を表します。

試す：金色の光源をドラッグすると角度が変わります。

どれだけ反射されるかは、表面で場の接線成分をつなぐことから決まり、その答えは偏光によって異なります。場が入射面に垂直な s 偏光では \(r_s=(n_1\cos\theta_i-n_2\cos\theta_t)/(n_1\cos\theta_i+n_2\cos\theta_t)\)、場が入射面内にある p 偏光では \(r_p=(n_2\cos\theta_i-n_1\cos\theta_t)/(n_2\cos\theta_i+n_1\cos\theta_t)\) です。光線に沿って描いた細い波は、本当の振幅と符号をもったその場です。密な媒質に入るとき、反射した s 波は反転します。

\(r_p\) はブルースター角 \(\tan\theta_B=n_2/n_1\) で 0 を通ります。そこでは反射光と屈折光が直角になり、ガラスの中で反射光の方向に沿って振動する双極子はその方向へ放射できないのです。その角度で水面や道路から反射した光は純粋な s 偏光で、偏光サングラスはそれを取り除きます。

\(n_1>n_2\) にして臨界角 \(\sin\theta_c=n_2/n_1\) を超えると、スネルの法則に解がなくなります。どちらの反射率もちょうど 1 になり、場は減衰波として第 2 の媒質に波長の何分の 1 かだけしみ込み、反射波は s と p で異なる位相のずれをもって戻ります。横のグラフは、すべての角度について \(R_s\) と \(R_p\) を描いたものです。""",
 [("Snell's law",'スネルの法則',r"n_1\sin\theta_i=n_2\sin\theta_t"),
  ('Reflection of s light','s 偏光の反射',r"r_s=\frac{n_1\cos\theta_i-n_2\cos\theta_t}{n_1\cos\theta_i+n_2\cos\theta_t}"),
  ('Reflection of p light','p 偏光の反射',r"r_p=\frac{n_2\cos\theta_i-n_1\cos\theta_t}{n_2\cos\theta_i+n_1\cos\theta_t}"),
  ('Reflected and transmitted power','反射率と透過率',r"\begin{aligned}R&=|r|^2\\T&=1-R\end{aligned}"),
  ('Brewster and critical angles','ブルースター角と臨界角',r"\begin{aligned}\tan\theta_B&=\frac{n_2}{n_1}\\\sin\theta_c&=\frac{n_2}{n_1}\end{aligned}")],
 r'Air to glass, \(n_2=1.5\), at \(45^\circ\): \(\sin\theta_t=\sin45^\circ/1.5=0.471\), so \(\theta_t=28.13^\circ\), \(\cos\theta_t=0.882\). Then \(r_s=(0.707-1.323)/(0.707+1.323)=-0.303\) and \(R_s=0.092\), while \(r_p=(1.061-0.882)/(1.061+0.882)=0.092\) and \(R_p=0.0085\). At normal incidence both are \(0.04\); the Brewster angle is \(\arctan1.5=56.31^\circ\). From inside the glass the critical angle is \(\arcsin(1/1.5)=41.81^\circ\).',
 r'空気からガラス（\(n_2=1.5\)）に \(45^\circ\) で入ると、\(\sin\theta_t=\sin45^\circ/1.5=0.471\) なので \(\theta_t=28.13^\circ\)、\(\cos\theta_t=0.882\) です。すると \(r_s=(0.707-1.323)/(0.707+1.323)=-0.303\)、\(R_s=0.092\)、一方 \(r_p=(1.061-0.882)/(1.061+0.882)=0.092\)、\(R_p=0.0085\) です。垂直入射ではどちらも \(0.04\) で、ブルースター角は \(\arctan1.5=56.31^\circ\) です。ガラスの内側からの臨界角は \(\arcsin(1/1.5)=41.81^\circ\) です。',
 r'The sign of \(r_p\) depends on how the p field directions are chosen; here they are chosen so that \(r_p=-r_s\) at normal incidence, and the waves drawn on the beams follow the same choice. The media are lossless and non-magnetic, the surface is flat and infinite, and the wave is a plane wave, so the finite beam width drawn in the scene is for illustration; the field waves are drawn with a wavelength far longer than that of light.',
 r'\(r_p\) の符号は p 偏光の場の向きの選び方によります。ここでは垂直入射で \(r_p=-r_s\) となるように選び、光線に描いた波も同じ選び方に従っています。媒質は損失がなく磁性もなく、表面は平らで無限に広く、波は平面波とします。そのため図の光線の有限の幅は説明のためのものです。場の波は、光よりずっと長い波長で描いています。',
 "Why does light reflected from a lake at a low sun appear strongly polarized?","日が低いとき、湖で反射した光が強く偏光しているのはなぜですか？",
 r"Near Brewster's angle (about \(53^\circ\) for water) the p reflectance is almost zero, so the reflected light is mostly s-polarized, with its field horizontal. Polarizing sunglasses block horizontal fields and remove the glare.",
 r'ブルースター角（水では約 \(53^\circ\)）の近くでは p 偏光の反射率がほぼ 0 なので、反射光はほとんど s 偏光で、場は水平です。偏光サングラスは水平な場を遮り、ぎらつきを取り除きます。',
 [p('n1',r'Index \(n_1\) of the first medium',r'第 1 の媒質の屈折率 \(n_1\)',1,2.5,0.01,1),p('n2',r'Index \(n_2\) of the block',r'ブロックの屈折率 \(n_2\)',1,2.5,0.01,1.5),p('th',r'Angle of incidence \(\theta_i\) (°)',r'入射角 \(\theta_i\)（°）',0,89,0.5,45),c('pol','Polarization','偏光',0,1,1,0,[['s (perpendicular)','s（垂直）'],['p (in the plane)','p（面内）']])]),
L('emw-lorentz','2. Dispersion: the Lorentz oscillator','2. 分散：ローレンツ振動子',
 r"""Model each electron in a dielectric as a charge on a spring: natural frequency \(\omega_0\), damping \(\gamma\), driven by the light's field \(E_0\cos\omega t\). In steady state it oscillates at the driving frequency with amplitude \(\omega_0^2/\sqrt{(\omega_0^2-\omega^2)^2+\gamma^2\omega^2}\) times its static response and a lag \(\phi\) with \(\tan\phi=\gamma\omega/(\omega_0^2-\omega^2)\).

Try: In the animation, compare the electron's dipole moment with the field, first well below the resonance and then above it.

The animation shows that one electron against the field: well below resonance its dipole moment follows the field almost in step, at \(\omega_0\) it lags by a quarter cycle and absorbs most, above it the dipole swings against the field. A density \(N\) of such dipoles gives the permittivity \(\varepsilon(\omega)=1+\omega_p^2/(\omega_0^2-\omega^2-i\gamma\omega)\) with \(\omega_p^2=Ne^2/\varepsilon_0m\), and the complex index \(n+i\kappa=\sqrt{\varepsilon}\).

Plotted against frequency, \(n\) rises slowly below the resonance (normal dispersion, why blue light bends more than red in glass), swings down through it (anomalous dispersion, shaded) while \(\kappa\) peaks, and between \(\omega_0\) and \(\omega_L=\sqrt{\omega_0^2+\omega_p^2}\) the real permittivity is negative and the medium reflects strongly, the reststrahlen band of ionic crystals.

The two curves are not independent: causality, the fact that the dipole cannot respond before the field arrives, makes \(\varepsilon(\omega)\) analytic in the upper half plane, and the Kramers–Kronig relations then fix the index at every frequency from the absorption at all frequencies.""",
 r"""誘電体の中の電子を、ばねにつながれた電荷と見なします。固有振動数 \(\omega_0\)、減衰 \(\gamma\) で、光の場 \(E_0\cos\omega t\) に駆動されます。定常状態では駆動の周波数で振動し、振幅は静的な応答の \(\omega_0^2/\sqrt{(\omega_0^2-\omega^2)^2+\gamma^2\omega^2}\) 倍、遅れ \(\phi\) は \(\tan\phi=\gamma\omega/(\omega_0^2-\omega^2)\) です。

試す：アニメーションで、電子の双極子モーメントと場を、まず共鳴よりずっと下で、次に共鳴より上で比べてください。

アニメーションはその一つの電子を場と並べて示します。共鳴よりずっと下では双極子モーメントは場にほぼそろって追従し、\(\omega_0\) では 4 分の 1 周期遅れて吸収が最大になり、その上では双極子は場と逆向きに振れます。密度 \(N\) のこうした双極子から、\(\omega_p^2=Ne^2/\varepsilon_0m\) として誘電率 \(\varepsilon(\omega)=1+\omega_p^2/(\omega_0^2-\omega^2-i\gamma\omega)\) と、複素屈折率 \(n+i\kappa=\sqrt{\varepsilon}\) が得られます。

周波数に対して描くと、\(n\) は共鳴より下でゆっくり増え（正常分散。ガラスで青い光が赤い光より大きく曲がる理由です）、共鳴を通るところで下がり（異常分散、陰の部分）、そこで \(\kappa\) が山になります。\(\omega_0\) と \(\omega_L=\sqrt{\omega_0^2+\omega_p^2}\) の間では誘電率の実部が負になり、媒質は強く反射します。イオン結晶の残留線の帯です。

二つの曲線は独立ではありません。双極子は場が届く前には応答できないという因果律によって \(\varepsilon(\omega)\) は上半平面で解析的になり、クラマース・クローニッヒの関係によって、あらゆる周波数での屈折率がすべての周波数での吸収から決まります。""",
 [('Equation of motion','運動方程式',r"m\ddot x+m\gamma\dot x+m\omega_0^2x=-eE_0\cos\omega t"),
  ('Permittivity','誘電率',r"\begin{aligned}\varepsilon(\omega)&=1+\frac{\omega_p^2}{\omega_0^2-\omega^2-i\gamma\omega}\\\omega_p^2&=\frac{Ne^2}{\varepsilon_0m}\end{aligned}"),
  ('Complex index','複素屈折率',r"n+i\kappa=\sqrt{\varepsilon}"),
  ('Lag of the electron','電子の遅れ',r"\tan\phi=\frac{\gamma\omega}{\omega_0^2-\omega^2}"),
  ('Sum rule','総和則',r"\int_0^\infty\omega\,\operatorname{Im}\varepsilon(\omega)\,d\omega=\frac{\pi}{2}\omega_p^2")],
 r'Take \(\omega_p=0.7\,\omega_0\) and \(\gamma=0.12\,\omega_0\). At \(\omega=0.9\,\omega_0\), \(\omega_0^2-\omega^2=0.19\) and \(\gamma\omega=0.108\), so \(\varepsilon=1+0.49(0.19+0.108i)/(0.19^2+0.108^2)=2.950+1.108i\), giving \(n=1.746\) and \(\kappa=0.317\). The lag is \(\arctan(0.108/0.19)=29.6^\circ\). The intensity falls by \(e\) in \(\lambda_0/4\pi\kappa=0.25\,\lambda_0\): this close to resonance the medium is nearly opaque. For a static field \(n=\sqrt{1.49}=1.22\).',
 r'\(\omega_p=0.7\,\omega_0\)、\(\gamma=0.12\,\omega_0\) とします。\(\omega=0.9\,\omega_0\) では \(\omega_0^2-\omega^2=0.19\)、\(\gamma\omega=0.108\) なので、\(\varepsilon=1+0.49(0.19+0.108i)/(0.19^2+0.108^2)=2.950+1.108i\) となり、\(n=1.746\)、\(\kappa=0.317\) です。遅れは \(\arctan(0.108/0.19)=29.6^\circ\) です。強度は \(\lambda_0/4\pi\kappa=0.25\,\lambda_0\) で \(1/e\) になり、共鳴にこれほど近いと媒質はほとんど不透明です。静的な場では \(n=\sqrt{1.49}=1.22\) です。',
 r'Real materials have many resonances, each with its own strength; a single oscillator is the simplest case. The model treats the local field as the applied field, which is accurate for a gas; in a dense solid the Clausius–Mossotti correction shifts the resonance. Frequencies are in units of \(\omega_0\).',
 r'本物の物質には多くの共鳴があり、それぞれに強さがあります。一つの振動子はもっとも簡単な場合です。この模型は局所的な場を加えた場と同じに扱っていて、気体では正確ですが、密な固体ではクラウジウス・モソッティの補正が共鳴をずらします。周波数は \(\omega_0\) を単位とします。',
 'Why does glass bend blue light more than red light?','ガラスが赤い光より青い光を大きく曲げるのはなぜですか？',
 r"Glass's electronic resonances are in the ultraviolet, so visible light sits below them, on the rising side of \(n(\omega)\). Blue is closer to the resonance than red, so its index is higher and it refracts more: normal dispersion.",
 r'ガラスの電子の共鳴は紫外にあるので、可視光はその下、\(n(\omega)\) が増えていく側にあります。青は赤より共鳴に近いので屈折率が大きく、より強く屈折します。これが正常分散です。',
 [p('w',r'Driving frequency \(\omega/\omega_0\)',r'駆動の周波数 \(\omega/\omega_0\)',0.2,2.2,0.01,0.9),p('g',r'Damping \(\gamma/\omega_0\)',r'減衰 \(\gamma/\omega_0\)',0.02,0.6,0.01,0.12),p('wp',r'Strength \(\omega_p/\omega_0\)',r'強さ \(\omega_p/\omega_0\)',0.2,1.5,0.05,0.7)]),
L('emw-skin','3. Metals: skin depth and the plasma frequency','3. 金属：表皮深さとプラズマ周波数',
 r"""In a metal the conduction electrons are free: set \(\omega_0=0\) in the Lorentz model and it becomes the Drude model, \(\varepsilon(\omega)=1-\omega_p^2/\omega(\omega+i\gamma)\), with the plasma frequency set by the electron density and the collision rate by the d.c. conductivity, \(\gamma=\varepsilon_0\omega_p^2/\sigma\). Three regimes follow, and the graph runs through all of them from 1 MHz to the ultraviolet.

Try: Choose a frequency and compare the reflectance with the field just inside the surface, drawn in the panel below it.

At low frequency, \(\omega\ll\gamma\), the current simply follows Ohm's law, the wave diffuses into the metal and dies within the skin depth \(\delta=\sqrt{2/\mu_0\sigma\omega}\): 8.4 mm in copper at 50 Hz, 1.3 micrometers at the 2.45 GHz of a microwave oven. That is why thick cables are no better than thin ones at high frequency, and why a thin metal film shields so well.

Between \(\gamma\) and \(\omega_p\), which for metals covers the infrared and the visible, the electrons respond with inertia rather than resistance, \(\varepsilon\) is large and negative, the skin depth levels off near \(c/\omega_p\), a few tens of nanometers, and almost all the light is reflected: metals shine.

Above \(\omega_p\), \(\varepsilon\) turns positive, the electrons can no longer screen the field, and the metal becomes transparent. For the alkali metals this happens in the near ultraviolet, as R. W. Wood found in 1933: sodium transmits light below about 210 nm, close to the free-electron estimate \(hc/\hbar\omega_p=205\) nm. The panel below the reflectance shows the field just inside the surface at the chosen frequency, decaying as \(e^{-z/\delta}\) while it oscillates.""",
 r"""金属では伝導電子は自由です。ローレンツ模型で \(\omega_0=0\) とするとドルーデ模型 \(\varepsilon(\omega)=1-\omega_p^2/\omega(\omega+i\gamma)\) になり、プラズマ周波数は電子密度で、衝突率は直流の伝導率で \(\gamma=\varepsilon_0\omega_p^2/\sigma\) と決まります。そこから三つの領域が生まれ、グラフは 1 MHz から紫外までそのすべてを通ります。

試す：周波数を選び、反射率と、その下の図に描かれた表面のすぐ内側の場を比べてください。

低い周波数 \(\omega\ll\gamma\) では、電流はただオームの法則に従い、波は金属の中へ拡散して、表皮深さ \(\delta=\sqrt{2/\mu_0\sigma\omega}\) の中で消えます。銅では 50 Hz で 8.4 mm、電子レンジの 2.45 GHz では 1.3 マイクロメートルです。高い周波数では太いケーブルが細いものより優れていない理由、薄い金属の膜がよく遮へいする理由がこれです。

\(\gamma\) と \(\omega_p\) の間、金属では赤外と可視にあたる領域では、電子は抵抗ではなく慣性で応答し、\(\varepsilon\) は大きな負の値になり、表皮深さは \(c/\omega_p\) の近く、数十ナノメートルで平らになり、光はほとんどすべて反射されます。金属が光るのはそのためです。

\(\omega_p\) より上では \(\varepsilon\) が正になり、電子はもう場を遮れず、金属は透明になります。アルカリ金属ではこれが近紫外で起こり、1933 年に R. W. ウッドが見つけたように、ナトリウムは約 210 nm より短い波長の光を通します。自由電子からの見積もり \(hc/\hbar\omega_p=205\) nm に近い値です。反射率の下の図は、選んだ周波数で表面のすぐ内側の場が振動しながら \(e^{-z/\delta}\) のように減衰する様子です。""",
 [('Drude permittivity','ドルーデの誘電率',r"\begin{aligned}\varepsilon(\omega)&=1-\frac{\omega_p^2}{\omega(\omega+i\gamma)}\\\gamma&=\frac{\varepsilon_0\omega_p^2}{\sigma}\end{aligned}"),
  ('Skin depth','表皮深さ',r"\delta=\frac{c}{\omega\kappa}\ \xrightarrow{\ \omega\ll\gamma\ }\ \sqrt{\frac{2}{\mu_0\sigma\omega}}"),
  ('Reflectance','反射率',r"R=\Bigl|\frac{1-N}{1+N}\Bigr|^2"),
  ('Loss at low frequency','低い周波数での損失',r"1-R\approx\sqrt{\frac{8\varepsilon_0\omega}{\sigma}}")],
 r'Copper has \(8.47\times10^{28}\) free electrons per cubic meter, so \(\omega_p=\sqrt{Ne^2/\varepsilon_0m}=1.64\times10^{16}\ \mathrm{s^{-1}}\), \(\hbar\omega_p=10.8\) eV, and with \(\sigma=5.96\times10^7\) S/m the collision rate is \(\gamma=4.0\times10^{13}\ \mathrm{s^{-1}}\), a relaxation time of 25 fs. At 2.45 GHz, \(\delta=\sqrt{2/(\mu_0\sigma\omega)}\) \(=\sqrt{2/(4\pi\times10^{-7}\times5.96\times10^7\times1.54\times10^{10})}\) \(=1.32\ \mu\)m, and the Hagen–Rubens law gives \(1-R=\sqrt{8\varepsilon_0\omega/\sigma}=1.35\times10^{-4}\): a microwave oven wall absorbs about one part in seven thousand.',
 r'銅は 1 立方メートルあたり \(8.47\times10^{28}\) 個の自由電子をもつので、\(\omega_p=\sqrt{Ne^2/\varepsilon_0m}=1.64\times10^{16}\ \mathrm{s^{-1}}\)、\(\hbar\omega_p=10.8\) eV です。\(\sigma=5.96\times10^7\) S/m から衝突率は \(\gamma=4.0\times10^{13}\ \mathrm{s^{-1}}\)、緩和時間にして 25 fs です。2.45 GHz では \(\delta=\sqrt{2/(\mu_0\sigma\omega)}\) \(=\sqrt{2/(4\pi\times10^{-7}\times5.96\times10^7\times1.54\times10^{10})}\) \(=1.32\ \mu\)m で、ハーゲン・ルーベンスの法則から \(1-R=\sqrt{8\varepsilon_0\omega/\sigma}=1.35\times10^{-4}\) です。電子レンジの壁は約 7000 分の 1 しか吸収しません。',
 r'The free-electron Drude model leaves out interband transitions, which color copper and gold and make real aluminum dip in reflectance near 1.5 eV; it also ignores the anomalous skin effect, which matters in very pure metals at low temperature. The numbers are free-electron estimates from the electron density and room-temperature conductivity.',
 r'自由電子のドルーデ模型はバンド間遷移を省いています。銅や金の色はそれによるもので、本物のアルミニウムの反射率が 1.5 eV 付近でへこむのもそのためです。また、低温のとても純粋な金属で重要になる異常表皮効果も無視しています。数値は電子密度と室温の伝導率からの自由電子の見積もりです。',
 'Why are metals shiny but transparent in the far ultraviolet?','金属が光っているのに、遠紫外では透明なのはなぜですか？',
 r'Below the plasma frequency the free electrons follow the field and screen it out, so \(\varepsilon<0\) and the wave is reflected. Above it they cannot keep up, \(\varepsilon\) becomes positive and the wave propagates through.',
 r'プラズマ周波数より下では自由電子が場に追従して場を遮るので \(\varepsilon<0\) となり、波は反射されます。それより上では電子が追従できず、\(\varepsilon\) が正になって波は通り抜けます。',
 [c('metal','Metal','金属',0,2,1,2,[['Copper','銅'],['Aluminium','アルミニウム'],['Sodium','ナトリウム']]),p('lf',r'Frequency \(\log_{10}(f/\mathrm{Hz})\)',r'周波数 \(\log_{10}(f/\mathrm{Hz})\)',6,17,0.02,14.8)])])
