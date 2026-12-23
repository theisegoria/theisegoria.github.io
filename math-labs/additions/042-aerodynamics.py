# Addition by hand: aerodynamics (exec'd by build.py). The first two labs are 3D.
add_expansion('aerodynamics','Aerodynamics: how a wing makes lift','空気力学：翼はどう揚力を生むか',r"""A wing works by turning the air that passes it downward, and the air pushes back. Explaining how much it turns takes three ideas. Around an airfoil section, the flow outside the thin boundary layer is very nearly ideal, and the lift is fixed by one number, the circulation, which the sharp trailing edge selects (the Kutta condition); Joukowski found a conformal map that solves the problem exactly.

A wing of finite span leaks air around its tips, so vortices trail behind it, wash the air down, and tilt the lift backwards into induced drag; Prandtl’s lifting line turns this into one integral equation.

Finally, an aircraft’s drag polar decides how far it can glide and how slowly it can sink, which is the arithmetic every glider and airliner is designed around.""",r"""翼は通り過ぎる空気を下へ曲げ、空気は翼を押し返します。どれだけ曲げるかを説明するには三つの考えが要ります。翼型断面のまわりでは、薄い境界層の外の流れはほとんど理想流体で、揚力はただ一つの数、循環で決まり、それを鋭い後縁が選びます（クッタ条件）。ジューコフスキーは、この問題を厳密に解く等角写像を見つけました。

有限の翼幅の翼では空気が翼端を回り込むので、渦が後ろへ流れ出して空気を吹き下ろし、揚力を後ろへ傾けて誘導抗力を生みます。プラントルの揚力線理論はこれを一つの積分方程式にしました。

最後に、機体の抗力極曲線が、どこまで滑空でき、どれだけゆっくり沈下できるかを決めます。グライダーも旅客機も、この計算を中心に設計されています。""",'engineering','Complex numbers, vector calculus, Fourier series','複素数、ベクトル解析、フーリエ級数','MIT OpenCourseWare · 16.100 Aerodynamics (Fall 2005)','https://ocw.mit.edu/courses/16-100-aerodynamics-fall-2005/',[
L('joukowski-aerofoil','1. The Joukowski airfoil: lift by conformal map','1. ジューコフスキー翼型：等角写像による揚力',
 r"""Flow past a circular cylinder is easy: a uniform stream, a doublet and, optionally, a vortex of circulation \(\Gamma\). The map \(z=\zeta+1/\zeta\) is conformal everywhere except \(\zeta=\pm1\), so it carries that flow to a flow past whatever shape the circle becomes.

Try: Move the circle and the angle of attack, and read the pressure.

A circle through \(\zeta=1\), centered slightly left of the origin and above it, becomes a rounded, cambered airfoil with a sharp trailing edge at \(z=2\). Any \(\Gamma\) gives a valid ideal flow, but only one keeps the velocity finite at the sharp edge: the one that puts the rear stagnation point of the circle exactly at \(\zeta=1\). That is the Kutta condition, and with it the Kutta–Joukowski theorem gives the lift.""",
 r"""円柱を過ぎる流れは簡単です。一様流と二重わき出し、それに必要なら循環 \(\Gamma\) の渦を加えます。写像 \(z=\zeta+1/\zeta\) は \(\zeta=\pm1\) を除くどこでも等角なので、その流れを、円が写った形を過ぎる流れに移します。

試す：円と迎角を動かし、圧力を読んでください。

\(\zeta=1\) を通り、中心が原点の少し左かつ上にある円は、丸い前縁と反りをもち、\(z=2\) に鋭い後縁をもつ翼型になります。どの \(\Gamma\) も正しい理想流を与えますが、鋭い縁で速度を有限に保つのはただ一つ、円の後ろのよどみ点をちょうど \(\zeta=1\) に置くものだけです。これがクッタ条件で、それを使うとクッタ・ジューコフスキーの定理が揚力を与えます。""",
 [('Joukowski map','ジューコフスキー写像',r"z=\zeta+\frac1\zeta"),
  ('Flow past the circle','円を過ぎる流れ',r"\begin{aligned}\frac{dW}{d\zeta}={}&U\Bigl(e^{-i\alpha}-\frac{a^2e^{i\alpha}}{(\zeta-\mu)^2}\Bigr)\\&{}+\frac{i\Gamma}{2\pi(\zeta-\mu)}\end{aligned}"),
  ('Kutta condition','クッタ条件',r"\Gamma=4\pi Ua\sin(\alpha+\beta)"),
  ('Lift','揚力',r"L'=\rho U\Gamma"),
  ('Pressure coefficient','圧力係数',r"C_p=1-\frac{|dW/dz|^2}{U^2}")],
 r'Center the circle at \(\mu=-0.08+0.08i\). Its radius is \(a=|1-\mu|=1.0830\) and the trailing edge sits at angle \(\beta=\arcsin(0.08/1.083)=4.24^\circ\) below the center, so the airfoil is 9.7% thick and has zero lift at \(-4.24^\circ\). At \(\alpha=5^\circ\) the Kutta condition sets \(\Gamma=4\pi\times1.083\times\sin9.24^\circ=2.184\) (with \(U=1\)). The chord is 4.022, so \(C_L=2\Gamma/c=1.086\). Thin-airfoil theory, \(2\pi(\alpha+\beta)=1.013\), is 7% low: thickness adds lift, roughly in proportion to \(1+0.77\,t/c\). Integrating the pressure around the surface gives the same 1.086.',
 r'円の中心を \(\mu=-0.08+0.08i\) に置きます。半径は \(a=|1-\mu|=1.0830\)、後縁は中心から見て角度 \(\beta=\arcsin(0.08/1.083)=4.24^\circ\) 下にあるので、翼型の厚さは 9.7% で、迎角 \(-4.24^\circ\) で揚力がゼロになります。\(\alpha=5^\circ\) ではクッタ条件により \(\Gamma=4\pi\times1.083\times\sin9.24^\circ=2.184\)（\(U=1\)）です。翼弦は 4.022 なので \(C_L=2\Gamma/c=1.086\) です。薄翼理論の \(2\pi(\alpha+\beta)=1.013\) は 7% 小さく、厚さはおよそ \(1+0.77\,t/c\) に比例して揚力を増やします。表面のまわりで圧力を積分しても同じ 1.086 が得られます。',
 r'This is inviscid, incompressible flow. It predicts no drag at all (d’Alembert’s paradox) and no stall: real airfoils separate from the upper surface somewhere between 12° and 18° and lose lift, while here the lift keeps rising. Joukowski airfoils have a cusped trailing edge with zero angle, unlike practical sections, and their pressure peak near the nose is sharper than a modern section would allow.',
 r'これは非粘性・非圧縮の流れです。抗力はまったく予言されず（ダランベールのパラドックス）、失速もありません。実際の翼型は 12° から 18° のあたりで上面から流れがはく離して揚力を失いますが、ここでは揚力が増えつづけます。ジューコフスキー翼型の後縁は角度ゼロのとがった形で、実用の断面とは違い、前縁近くの圧力のピークも現代の断面より鋭くなります。',
 'Why does the sharp trailing edge decide the circulation?','なぜ鋭い後縁が循環を決めるのですか？',
 r'Ideal flow allows any circulation, and with the wrong one the air would have to whip around the sharp edge, where the speed would be infinite. Real air cannot do that: the viscous boundary layer separates and sheds a starting vortex until the flow leaves the edge smoothly. By Kelvin’s theorem the wing is left with an equal and opposite circulation, and that is exactly the Kutta value.',
 r'理想流はどんな循環も許しますが、誤った循環だと空気は鋭い縁を回り込まなければならず、そこで速度が無限大になります。実際の空気にはそれができません。粘性の境界層がはく離し、流れが縁からなめらかに離れるようになるまで出発渦を放出します。ケルビンの定理により、翼には大きさが等しく向きが逆の循環が残り、それがちょうどクッタの値です。',
 [p('alpha','Angle of attack α (°)','迎角 α（°）',-8,16,0.5,5),p('mx','Circle center, real part','円の中心の実部',-0.25,0,0.005,-0.08),p('my','Circle center, imaginary part','円の中心の虚部',0,0.2,0.005,0.08)]),
L('finite-wing','2. A finite wing: trailing vortices and induced drag','2. 有限翼：後流渦と誘導抗力',
 r"""On a real wing the high pressure underneath spills around the tips, so the lift must fall to zero there. Helmholtz’s theorem says a vortex line cannot end in the air, so wherever the circulation \(\Gamma(y)\) changes along the span, a vortex of strength \(-d\Gamma/dy\) trails away downstream.

Try: Change the planform, the aspect ratio and the twist, and compare the loading with the ideal ellipse.

Together these induce a downward velocity at the wing, the downwash, which lowers each section’s effective angle of attack by \(\alpha_i\) and tilts its lift backwards: induced drag, the price of making lift with a wing of finite span. Prandtl wrote \(\Gamma\) as a sine series and turned the problem into a linear system.""",
 r"""実際の翼では、下面の高い圧力が翼端を回り込むので、揚力はそこでゼロにならなければなりません。ヘルムホルツの定理によれば渦線は空中で終われないので、循環 \(\Gamma(y)\) が翼幅に沿って変わるところでは必ず、強さ \(-d\Gamma/dy\) の渦が下流へ流れ出します。

試す：平面形、アスペクト比、ねじりを変え、分布を理想の楕円と比べてください。

これらがあわせて翼に下向きの速度、つまり吹き下ろしを誘導し、各断面の有効迎角を \(\alpha_i\) だけ下げ、揚力を後ろへ傾けます。これが誘導抗力で、有限の翼幅の翼で揚力を作るための代価です。プラントルは \(\Gamma\) を正弦級数で書き、問題を連立一次方程式にしました。""",
 [('Circulation as a sine series','正弦級数で書いた循環',r"\begin{aligned}\Gamma(\theta)&=2bU\sum_n A_n\sin n\theta\\\ y&=-\tfrac b2\cos\theta\end{aligned}"),
  ('Lifting-line equation','揚力線の方程式',r"\begin{aligned}&\sum_n A_n\sin n\theta\,\bigl(n\mu+\sin\theta\bigr)=\mu\,\alpha\sin\theta\\&\mu=\frac{a_0c}{4b}\end{aligned}"),
  ('Lift coefficient','揚力係数',r"C_L=\pi\,AR\,A_1"),
  ('Induced drag','誘導抗力',r"\begin{aligned}C_{D_i}&=\frac{C_L^2}{\pi e\,AR}\\\ e&=\frac{A_1^2}{\sum nA_n^2}\end{aligned}")],
 r'An untwisted elliptic wing of aspect ratio 8 has a purely elliptic loading, \(A_n=0\) for \(n>1\), so \(e=1\) and its lift slope is \(2\pi/(1+2/8)=5.03\) per radian instead of the airfoil’s \(2\pi\). At \(5^\circ\) that is \(C_L=0.439\) and \(C_{D_i}=0.439^2/(8\pi)=0.0077\). A rectangular wing of the same aspect ratio loads its tips too heavily for their chord: \(e=0.937\), \(C_L=0.422\). Tapering it to a tip chord 0.4 of the root brings \(e\) back to 0.987, almost elliptic, which is why so many wings are tapered.',
 r'ねじりのないアスペクト比 8 の楕円翼は純粋な楕円分布をもち、\(n>1\) で \(A_n=0\) なので \(e=1\) です。揚力傾斜は翼型の \(2\pi\) ではなく \(2\pi/(1+2/8)=5.03\)（1/rad）です。\(5^\circ\) では \(C_L=0.439\)、\(C_{D_i}=0.439^2/(8\pi)=0.0077\) です。同じアスペクト比の矩形翼は、翼端に翼弦の割に重すぎる荷重をかけるので \(e=0.937\)、\(C_L=0.422\) です。翼端の翼弦を翼根の 0.4 にテーパーをつけると \(e\) は 0.987 に戻り、ほぼ楕円になります。多くの翼にテーパーがあるのはこのためです。',
 r'Lifting-line theory assumes an unswept wing of large aspect ratio (above about 4) with attached flow and a lift slope of \(2\pi\) per radian for every section; it uses straight trailing vortices, which in reality roll up into two tip vortices within a few spans. The drawn vortex thickness is proportional to the square root of the strength shed in each strip. Sections are symmetric, so the zero-lift angle is zero; washout twists the tip nose-down linearly.',
 r'揚力線理論は、後退角がなくアスペクト比の大きい（およそ 4 以上の）翼で、流れが付着し、どの断面も揚力傾斜が \(2\pi\)（1/rad）であると仮定します。後流渦はまっすぐとしていますが、実際には翼幅の数倍のうちに巻き上がって二本の翼端渦になります。描いた渦の太さは、各帯から放出される強さの平方根に比例します。断面は対称なので揚力ゼロの迎角はゼロで、ウォッシュアウトは翼端を直線的に機首下げにねじります。',
 'Why do gliders have such long, thin wings?','なぜグライダーの翼はあんなに細長いのですか？',
 r'Induced drag is \(C_L^2/(\pi e\,AR)\), so for the same lift it falls in inverse proportion to the aspect ratio. A glider flies slowly at high \(C_L\), where induced drag dominates, so an aspect ratio of 20 to 40 pays for its weight and structural difficulty. Physically, a longer span pushes a larger mass of air down more gently, and kinetic energy left in the wake is what the drag pays for.',
 r'誘導抗力は \(C_L^2/(\pi e\,AR)\) なので、同じ揚力ならアスペクト比に反比例して小さくなります。グライダーは大きな \(C_L\) でゆっくり飛び、そこでは誘導抗力が支配的なので、アスペクト比 20 から 40 は重さと構造の難しさに見合います。物理的には、長い翼幅はより大きな質量の空気をよりおだやかに押し下げます。抗力が支払っているのは、後流に残る運動エネルギーです。',
 [c('plan','Planform','平面形',0,2,1,1,[['Rectangular','矩形'],['Tapered','テーパー'],['Elliptic','楕円']]),p('taper','Taper ratio (tip / root chord)','テーパー比（翼端 / 翼根の翼弦）',0.1,1,0.05,0.4),p('ar','Aspect ratio AR','アスペクト比 AR',3,20,0.5,8),p('alpha','Angle of attack α (°)','迎角 α（°）',-4,12,0.5,5),p('twist','Washout at the tip (°)','翼端のウォッシュアウト（°）',0,6,0.5,0)]),
L('glide-polar','3. The glide polar','3. 滑空の極曲線',
 r"""An aircraft’s drag is roughly a constant part, skin friction and form drag, plus the induced part, which grows as the square of the lift coefficient. This parabolic drag polar decides its performance. In a steady glide the lift-to-drag ratio is the glide ratio, so the best glide is at the lift coefficient where induced drag equals parasite drag, found by drawing a tangent from the origin.

Try: Change the wing loading W/S and watch the whole speed polar slide without changing its shape.

A glider staying aloft in a thermal wants the least sink rate instead, which comes at a slower speed. Weight, through the wing loading \(W/S\), moves the whole speed polar to higher speeds without changing its shape.""",
 r"""機体の抗力は、おおよそ一定の部分（摩擦抗力と形状抗力）と、揚力係数の二乗で増える誘導抗力の和です。この放物線の抗力極曲線が性能を決めます。定常滑空では揚抗比が滑空比なので、最良の滑空は誘導抗力と有害抗力が等しくなる揚力係数で起こり、原点から接線を引けば見つかります。

試す：翼面荷重 W/S を変え、速度極曲線全体が形を変えずにずれる様子を見てください。

サーマルの中で高度を保ちたいグライダーは、代わりに最小の沈下率を求め、それはより遅い速度で得られます。重さは翼面荷重 \(W/S\) を通して、速度極曲線全体を形を変えずに速い方へずらします。""",
 [('Drag polar','抗力極曲線',r"\begin{aligned}C_D&=C_{D0}+KC_L^2\\\ K&=\frac1{\pi e\,AR}\end{aligned}"),
  ('Best glide','最良の滑空',r"\begin{aligned}&\Bigl(\frac LD\Bigr)_{\max}=\frac1{2\sqrt{KC_{D0}}}\\&\quad\text{at}\ C_L=\sqrt{\frac{C_{D0}}K}\end{aligned}"),
  ('Speed','速度',r"V=\sqrt{\frac{2W/S}{\rho C_L}}"),
  ('Sink rate','沈下率',r"\begin{aligned}&w=V\frac{C_D}{C_L}\\&\ w_{\min}\ \text{at}\ C_L=\sqrt{\frac{3C_{D0}}K}\end{aligned}")],
 r'Take a glider with aspect ratio 18, \(e=0.9\), \(C_{D0}=0.012\) and wing loading 350 N/m² at sea level. Then \(K=1/(\pi\times0.9\times18)=0.0196\), the best glide ratio is \(1/(2\sqrt{0.0196\times0.012})=32.6\) at \(C_L=0.781\), flown at \(\sqrt{2\times350/(1.225\times0.781)}=27.0\) m/s with a sink rate of \(27.0/32.6=0.83\) m/s. Minimum sink is at \(C_L=\sqrt3\times0.781=1.354\), at 20.5 m/s, where \(C_D=4C_{D0}\) and the sink is 0.73 m/s. Adding ballast to double the wing loading leaves the glide ratio at 32.6 and raises every speed by \(\sqrt2\).',
 r'アスペクト比 18、\(e=0.9\)、\(C_{D0}=0.012\)、翼面荷重 350 N/m² のグライダーを海面高度で考えます。\(K=1/(\pi\times0.9\times18)=0.0196\) で、最良の滑空比は \(C_L=0.781\) で \(1/(2\sqrt{0.0196\times0.012})=32.6\) です。このときの速度は \(\sqrt{2\times350/(1.225\times0.781)}=27.0\) m/s、沈下率は \(27.0/32.6=0.83\) m/s です。最小沈下は \(C_L=\sqrt3\times0.781=1.354\)、速度 20.5 m/s で起こり、そこでは \(C_D=4C_{D0}\)、沈下率は 0.73 m/s です。バラストを積んで翼面荷重を二倍にしても滑空比は 32.6 のままで、どの速度も \(\sqrt2\) 倍になります。',
 r'The parabolic polar is an idealization: \(C_{D0}\) actually varies with \(C_L\) and with speed (Reynolds number), and a real polar is measured. The stall limit \(C_{L,\max}=1.4\) is a typical value without flaps. The minimum-sink point is close to the stall here, as it is for many gliders, which is why pilots circle in thermals a little faster than the formula says. Air density is the sea-level value.',
 r'放物線の極曲線は理想化です。実際には \(C_{D0}\) は \(C_L\) や速度（レイノルズ数）によって変わり、本当の極曲線は測定で得ます。失速の限界 \(C_{L,\max}=1.4\) はフラップなしの典型的な値です。ここでは多くのグライダーと同じく最小沈下の点が失速の近くにあり、パイロットがサーマルの中を式より少し速く旋回するのはこのためです。空気の密度は海面高度の値です。',
 'Why does weight not change the best glide ratio?','なぜ重さは最良の滑空比を変えないのですか？',
 r'The glide ratio is \(L/D=C_L/C_D\), which depends only on the lift coefficient, not on the weight. A heavier glider simply flies the same \(C_L\) faster, since lift \(\tfrac12\rho V^2SC_L\) must equal the larger weight, so \(V\propto\sqrt{W/S}\). It covers the same distance per meter of height but more quickly, which wins races in strong conditions.',
 r'滑空比は \(L/D=C_L/C_D\) で、揚力係数だけで決まり、重さにはよりません。重いグライダーは同じ \(C_L\) で速く飛ぶだけです。揚力 \(\tfrac12\rho V^2SC_L\) が大きな重さに等しくなければならないので \(V\propto\sqrt{W/S}\) となります。高度 1 メートルあたり同じ距離を、より速く進みます。条件のよい日にはそれがレースに勝ちます。',
 [p('ar','Aspect ratio AR','アスペクト比 AR',5,30,0.5,18),p('e','Span efficiency e','翼幅効率 e',0.6,1,0.01,0.9),p('cd0','Parasite drag C_D0','有害抗力 C_D0',0.005,0.05,0.001,0.012),p('ws','Wing loading W/S (N/m²)','翼面荷重 W/S（N/m²）',150,600,10,350),p('V','Airspeed V (m/s)','対気速度 V（m/s）',15,60,0.5,28)])])
