
# Addition by hand: waveguides, transmission lines and cavity resonators (exec'd by build.py). Labs 2 and 3 are 3D.
add_expansion('waveguides-transmission-lines','Waveguides and transmission lines: guided waves and resonant cavities','導波管と伝送線路：導かれる波と共振空洞',r"""Once a signal's wavelength is no longer much larger than the circuit that carries it, wires stop behaving like wires and become guides for electromagnetic waves. A pair of conductors, a coaxial cable or a printed trace over a ground plane, carries a wave of voltage and current that travels at nearly the speed of light, and the ratio of voltage to current in that wave is a property of the line itself, its characteristic impedance \(Z_0\), typically 50 or 75 ohms.

Where the line meets a load of a different impedance part of the wave is reflected, with reflection coefficient \(\Gamma=(Z_L-Z_0)/(Z_L+Z_0)\): an open end returns the pulse upright, a short returns it inverted, and only a matched load absorbs it all, which is why every high-speed link is terminated.

At microwave frequencies a single hollow metal pipe does better than a pair of wires. The field inside must vanish along the walls, so only certain transverse patterns, the modes, fit; each has a cutoff frequency below which it cannot travel at all, and above it the wave zigzags between the walls, its crests running faster than light while its energy travels slower.

Close both ends of the pipe and the traveling waves become standing waves at discrete frequencies, the resonances of a cavity, like the modes of a violin string in three dimensions, and counting them at high frequency gives Weyl's law, the starting point of the theory of black-body radiation.

These experiments send a pulse down a line and watch its echoes in time and space, show the field of the modes in a WR-90 waveguide beside their dispersion curves, and let you tune a copper cavity by moving its lid.""",r"""信号の波長が、それを運ぶ回路より十分大きいとは言えなくなると、導線は導線としてふるまうのをやめ、電磁波を導く道になります。一対の導体、すなわち同軸ケーブルやグランド面の上のプリント配線は、ほぼ光の速さで進む電圧と電流の波を運び、その波の電圧と電流の比は線路そのものの性質、特性インピーダンス \(Z_0\) で、ふつう 50 Ω か 75 Ω です。

線路が異なるインピーダンスの負荷につながるところでは、波の一部が反射係数 \(\Gamma=(Z_L-Z_0)/(Z_L+Z_0)\) で反射されます。開放端はパルスをそのまま返し、短絡端は反転させて返し、整合した負荷だけがすべてを吸収します。あらゆる高速の伝送路が終端されているのはそのためです。

マイクロ波の周波数では、一対の導線より中空の金属管 1 本のほうが優れています。内部の場は壁に沿って 0 にならなければならないので、断面には特定の模様、すなわちモードしか収まりません。各モードにはしゃ断周波数があり、それより下ではまったく進めず、それより上では波は壁の間をジグザグに進み、山は光より速く動き、エネルギーは光より遅く進みます。

管の両端を閉じると、進む波は離散的な周波数の定在波、すなわち空洞の共振になります。3 次元のバイオリンの弦のモードのようなもので、高い周波数でそれを数えるとワイルの法則が得られ、黒体放射の理論の出発点になります。

ここでの実験では、線路にパルスを送ってそのこだまを時間と空間の中で見て、WR-90 導波管のモードの場を分散曲線と並べて示し、ふたを動かして銅の空洞を同調させます。""",'physics','Electromagnetic waves in matter (reflection, boundary conditions on conductors), circuits (impedance), the wave equation and separation of variables','物質中の電磁波（反射、導体での境界条件）、電気回路（インピーダンス）、波動方程式と変数分離','MIT OpenCourseWare · 6.013 Electromagnetics and Applications (Spring 2009)','https://ocw.mit.edu/courses/6-013-electromagnetics-and-applications-spring-2009/',[
L('wg-tline','1. Echoes on a transmission line','1. 伝送線路のこだま',
 r"""A coaxial cable is two conductors with a fixed geometry, so it has an inductance \(\mathcal L\) and a capacitance \(\mathcal C\) per meter, and the telegrapher's equations \(\partial V/\partial x=-\mathcal L\,\partial I/\partial t\), \(\partial I/\partial x=-\mathcal C\,\partial V/\partial t\) combine into a wave equation with speed \(1/\sqrt{\mathcal{LC}}\), about two thirds of \(c\) in a polyethylene cable.

Try: Drag the time, change the load, and press Play to send the pulse.

A wave going one way has \(V=Z_0I\) with \(Z_0=\sqrt{\mathcal L/\mathcal C}\); a wave going the other way has \(V=-Z_0I\). At a load the voltage and current must also satisfy \(V=Z_LI\), and the only way to meet both conditions is to add a reflected wave with \(\Gamma_L=(Z_L-Z_0)/(Z_L+Z_0)\) times the incident voltage.

Here a source with internal resistance \(Z_s\) launches a short pulse of height \(Z_0/(Z_0+Z_s)\) times its voltage. At the load a fraction \(\Gamma_L\) comes back; at the source, which looks to the line like another load, a fraction \(\Gamma_S\) of that returns again, and so on, each echo smaller by \(\Gamma_L\Gamma_S\).

The left graph shows the line at one moment, with the forward and backward waves dashed; the right graph shows the whole history as a picture in position and time, where every bounce is a diagonal line, the lattice diagram engineers use to find reflections. A load equal to \(Z_0\) swallows the pulse on arrival; a short or an open sends all of it back; a source matched to the line absorbs the echo.""",
 r"""同軸ケーブルは形の決まった 2 本の導体なので、1 メートルあたりのインダクタンス \(\mathcal L\) とキャパシタンス \(\mathcal C\) をもち、電信方程式 \(\partial V/\partial x=-\mathcal L\,\partial I/\partial t\)、\(\partial I/\partial x=-\mathcal C\,\partial V/\partial t\) を組み合わせると、速さ \(1/\sqrt{\mathcal{LC}}\) の波動方程式になります。ポリエチレンのケーブルでは \(c\) のおよそ 3 分の 2 です。

試す：時刻をドラッグし、負荷を変え、再生を押してパルスを送ってください。

一方向に進む波では \(Z_0=\sqrt{\mathcal L/\mathcal C}\) として \(V=Z_0I\)、反対向きの波では \(V=-Z_0I\) です。負荷では電圧と電流が \(V=Z_LI\) も満たさなければならず、両方の条件を満たす唯一の方法は、入射電圧の \(\Gamma_L=(Z_L-Z_0)/(Z_L+Z_0)\) 倍の反射波を加えることです。

ここでは内部抵抗 \(Z_s\) の電源が、電圧の \(Z_0/(Z_0+Z_s)\) 倍の高さの短いパルスを送り出します。負荷でその \(\Gamma_L\) 倍が戻り、線路から見ればもう一つの負荷である電源で、さらにその \(\Gamma_S\) 倍が戻り、こだまは \(\Gamma_L\Gamma_S\) 倍ずつ小さくなっていきます。

左のグラフはある瞬間の線路で、前進波と後退波を破線で示しています。右のグラフは全体の履歴を位置と時間の図にしたもので、反射のたびに斜めの線が現れます。技術者が反射を調べるのに使う格子図です。\(Z_0\) に等しい負荷は到着したパルスを吸収し、短絡や開放はすべてを返し、線路に整合した電源はこだまを吸収します。""",
 [('Wave equation','波動方程式',r"\frac{\partial^2V}{\partial x^2}=\mathcal{LC}\,\frac{\partial^2V}{\partial t^2}"),
  ('Characteristic impedance','特性インピーダンス',r"Z_0=\sqrt{\frac{\mathcal L}{\mathcal C}}"),
  ('Reflection coefficients','反射係数',r"\begin{aligned}\Gamma_L&=\frac{Z_L-Z_0}{Z_L+Z_0}\\\Gamma_S&=\frac{Z_s-Z_0}{Z_s+Z_0}\end{aligned}"),
  ('Launched pulse','送り出すパルス',r"V^+=V_s\frac{Z_0}{Z_0+Z_s}"),
  ('Standing wave ratio','定在波比',r"\mathrm{VSWR}=\frac{1+|\Gamma|}{1-|\Gamma|}")],
 r'A 50 Ω line from a 20 Ω source into a 150 Ω load: the launched pulse is \(50/70=0.714\,V_s\). At the load \(\Gamma_L=100/200=0.5\), so \(0.357\,V_s\) returns, upright. At the source \(\Gamma_S=-30/70=-0.429\), so \(-0.153\,V_s\) goes out again, inverted, then \(-0.077\,V_s\) comes back, and so on. A step would settle at \(150/170=0.882\,V_s\), the d.c. divider, which is what the geometric series of all these echoes adds up to. The VSWR on the line is \(1.5/0.5=3\).',
 r'50 Ω の線路で、20 Ω の電源から 150 Ω の負荷を駆動します。送り出すパルスは \(50/70=0.714\,V_s\) です。負荷では \(\Gamma_L=100/200=0.5\) なので、\(0.357\,V_s\) がそのままの向きで戻ります。電源では \(\Gamma_S=-30/70=-0.429\) なので、\(-0.153\,V_s\) が反転して再び出ていき、次に \(-0.077\,V_s\) が戻り、以下同様です。ステップ入力なら \(150/170=0.882\,V_s\) に落ち着きます。これは直流の分圧で、これらのこだまの等比級数の和になっています。線路上の電圧定在波比は \(1.5/0.5=3\) です。',
 r'The line is lossless and the loads are pure resistances; a reactive load (a capacitor, an inductor) reflects a changed shape rather than a scaled copy. Time is measured in one-way transit times and the pulse is a Gaussian of fixed width. Real cables add a small loss that rounds and shrinks the echoes.',
 r'線路は損失がなく、負荷は純粋な抵抗とします。リアクタンスをもつ負荷（コンデンサーやコイル）は、縮尺した複製ではなく形の変わったパルスを反射します。時間は片道の伝搬時間を単位とし、パルスは幅の決まったガウス形です。本物のケーブルにはわずかな損失があり、こだまを丸め、小さくします。',
 'Why does a fast digital signal need a 50 ohm resistor at the end of its line?','高速のデジタル信号の線路の終端に 50 Ω の抵抗が必要なのはなぜですか？',
 r'Without it each edge is reflected back and forth, and the echoes add ringing that can be read as extra bits. A load equal to \(Z_0\) makes \(\Gamma_L=0\): the wave is absorbed on its first arrival.',
 r'それがないと、信号の立ち上がりのたびに反射が行き来し、そのこだまが余分なビットと読まれかねないリンギングを加えます。\(Z_0\) に等しい負荷では \(\Gamma_L=0\) となり、波は最初の到着で吸収されます。',
 [p('RL',r'Load resistance \(Z_L\) (Ω)',r'負荷抵抗 \(Z_L\)（Ω）',0,500,1,150),c('open','Load','負荷',0,1,1,0,[['Resistor','抵抗'],['Open circuit','開放']]),p('RS',r'Source resistance \(Z_s\) (Ω)',r'電源の内部抵抗 \(Z_s\)（Ω）',5,200,1,20),p('t',r'Time \(t\) (transit times)',r'時刻 \(t\)（伝搬時間）',0,6,0.01,1.4)]),
L('wg-rect','2. Modes of a rectangular waveguide','2. 方形導波管のモード',
 r"""Inside a hollow copper pipe of width \(a\) and height \(b\) the fields obey the wave equation, and on the walls the tangential electric field must vanish. Separating variables, a transverse-electric (TE) mode has an electric field across the guide that varies as \(\cos\) and \(\sin\) of \(m\pi y/a\) and \(n\pi z/b\), with whole numbers \(m,n\), times a wave \(e^{i(\beta x-\omega t)}\) along it.

Try: Choose a mode and compare its field in the 3D view with its dispersion curve in the graph beside it.

The wave equation then demands \(\beta^2=(\omega/c)^2-k_c^2\) with \(k_c^2=(m\pi/a)^2+(n\pi/b)^2\): each mode has a cutoff frequency \(f_c=ck_c/2\pi\). Above it \(\beta\) is real and the mode travels; below it \(\beta\) is imaginary and the field dies away as \(e^{-\alpha x}\) within a few millimeters, which is how the perforated door of a microwave oven keeps 2.45 GHz inside.

The 3D view draws the field of the chosen mode in a WR-90 guide, the standard X-band size, 22.86 mm by 10.16 mm, and the graph beside it is the dispersion of five modes. The lowest, \(\mathrm{TE_{10}}\), has a single half-wave across the broad side and cuts off at \(c/2a=6.56\) GHz; between that and the next cutoff, \(\mathrm{TE_{20}}\) at 13.1 GHz, it is the only mode that propagates, and that single-mode band, 8.2 to 12.4 GHz in practice, is what the guide is used for.

A mode is a plane wave bouncing between the side walls at an angle; its crests sweep along the guide at the phase velocity \(v_p=\omega/\beta>c\), while energy moves at the group velocity \(v_g=d\omega/d\beta<c\), and \(v_pv_g=c^2\).""",
 r"""幅 \(a\)、高さ \(b\) の中空の銅の管の中では、場は波動方程式に従い、壁の上では電場の接線成分が 0 でなければなりません。変数を分離すると、横電場（TE）モードの電場は導波管を横切る向きで、整数 \(m,n\) について \(m\pi y/a\) と \(n\pi z/b\) の \(\cos\) と \(\sin\) で変化し、それに管に沿った波 \(e^{i(\beta x-\omega t)}\) がかかります。

試す：モードを選び、3D 表示の場と、横のグラフの分散曲線を比べてください。

すると波動方程式から、\(k_c^2=(m\pi/a)^2+(n\pi/b)^2\) として \(\beta^2=(\omega/c)^2-k_c^2\) が要求されます。各モードにはしゃ断周波数 \(f_c=ck_c/2\pi\) があります。それより上では \(\beta\) は実数でモードは進み、それより下では \(\beta\) は虚数で、場は数ミリメートルのうちに \(e^{-\alpha x}\) のように消えます。電子レンジの穴のあいた扉が 2.45 GHz を中に閉じ込めるのはこの仕組みです。

3D 表示は、X 帯の標準寸法 22.86 mm × 10.16 mm の WR-90 導波管の中の、選んだモードの場を描いたもので、横のグラフは五つのモードの分散です。最低次の \(\mathrm{TE_{10}}\) は広い辺に半波長が一つ収まり、\(c/2a=6.56\) GHz でしゃ断されます。それと次のしゃ断周波数、13.1 GHz の \(\mathrm{TE_{20}}\) の間では、それだけが伝わるモードで、この単一モードの帯域、実際には 8.2 GHz から 12.4 GHz が導波管の使い道です。

モードとは、側壁の間をある角度で反射しながら進む平面波です。その山は位相速度 \(v_p=\omega/\beta>c\) で管に沿って動き、エネルギーは群速度 \(v_g=d\omega/d\beta<c\) で進み、\(v_pv_g=c^2\) です。""",
 [('Dispersion','分散',r"\begin{aligned}\beta&=\sqrt{\frac{\omega^2}{c^2}-k_c^2}\\k_c^2&=\Bigl(\frac{m\pi}{a}\Bigr)^2+\Bigl(\frac{n\pi}{b}\Bigr)^2\end{aligned}"),
  ('Cutoff frequency','しゃ断周波数',r"f_c=\frac c2\sqrt{\frac{m^2}{a^2}+\frac{n^2}{b^2}}"),
  ('Guide wavelength','管内波長',r"\lambda_g=\frac{\lambda_0}{\sqrt{1-(f_c/f)^2}}"),
  ('Group and phase velocity','群速度と位相速度',r"\begin{aligned}v_g&=c\sqrt{1-(f_c/f)^2}\\v_pv_g&=c^2\end{aligned}")],
 r'In WR-90 at 10 GHz the \(\mathrm{TE_{10}}\) cutoff is \(c/2a=2.998\times10^8/0.04572=6.557\) GHz, so \(\sqrt{1-(6.557/10)^2}=0.755\). The free-space wavelength is 29.98 mm and the guide wavelength \(29.98/0.755=39.71\) mm; the group velocity is \(0.755\,c\) and the phase velocity \(1.324\,c\). At 5 GHz, below cutoff, \(\alpha=(2\pi/c)\sqrt{6.557^2-5^2}\times10^9=88.9\ \mathrm{m^{-1}}\): the field falls by \(e\) every 11 mm.',
 r'WR-90 で 10 GHz のとき、\(\mathrm{TE_{10}}\) のしゃ断周波数は \(c/2a=2.998\times10^8/0.04572=6.557\) GHz なので、\(\sqrt{1-(6.557/10)^2}=0.755\) です。自由空間の波長は 29.98 mm、管内波長は \(29.98/0.755=39.71\) mm で、群速度は \(0.755\,c\)、位相速度は \(1.324\,c\) です。しゃ断より下の 5 GHz では \(\alpha=(2\pi/c)\sqrt{6.557^2-5^2}\times10^9=88.9\ \mathrm{m^{-1}}\) で、場は 11 mm ごとに \(1/e\) になります。',
 r'Only TE modes are drawn; TM modes, with the magnetic field transverse, also exist for \(m,n\ge1\) and share the TE cutoffs. The walls are perfect conductors; real copper adds a small loss that rises near cutoff. The field strokes are scaled for visibility, and the near wall and the top are cut away.',
 r'描いているのは TE モードだけです。磁場が横向きの TM モードも \(m,n\ge1\) で存在し、TE と同じしゃ断周波数をもちます。壁は完全導体とします。本物の銅はわずかな損失を加え、それはしゃ断の近くで大きくなります。場の線は見やすいように縮尺し、手前の壁と上面は切り取っています。',
 'Why can a phase velocity faster than light not carry a signal?','光より速い位相速度で信号を送れないのはなぜですか？',
 r'The phase velocity is how fast the pattern of crests moves along the guide, like the point where a wave meets a beach at a slant. Energy and information travel with the group velocity, \(v_g=c^2/v_p<c\).',
 r'位相速度は山の模様が管に沿って動く速さで、斜めに打ち寄せる波と浜辺の交点の動きのようなものです。エネルギーと情報は群速度 \(v_g=c^2/v_p<c\) で進みます。',
 [c('mode','Mode','モード',0,4,1,0,[['TE10','TE10'],['TE20','TE20'],['TE01','TE01'],['TE11','TE11'],['TE21','TE21']]),p('f','Frequency (GHz)','周波数（GHz）',4,25,0.05,10)]),
L('wg-cavity','3. A cavity resonator','3. 空洞共振器',
 r"""Close a length \(d\) of waveguide with metal at both ends and the traveling waves bounce back and forth into standing waves. Now the field must also vanish on the end walls, so \(\beta\) is quantized too, \(\beta=p\pi/d\), and the box rings only at the frequencies \(f_{mnp}=\tfrac c2\sqrt{(m/a)^2+(n/b)^2+(p/d)^2}\).

Try: Drag the lid to change \(d\) and watch the spectrum slide: modes with \(p=0\) stay put, others move. This is how cavity wavemeters, klystrons and the tuning screws of microwave filters work.

For each set of indices there are up to two field patterns, a TE mode with no electric field along \(d\) and a TM mode with no magnetic field along it; TE needs \(p\ge1\) and TM needs \(m,n\ge1\). The lowest mode of a box whose height \(b\) is the smallest side is \(\mathrm{TE_{101}}\): one half-wave across \(a\), one along \(d\), and the electric field pointing across \(b\), largest in the middle.

The graph also counts the modes below each frequency. Hermann Weyl proved in 1911 that for large frequencies the count depends only on the box's volume, \(N\approx8\pi Vf^3/3c^3\), with a correction from its edges, whatever its shape. Multiplied by the energy per mode, that count is the Rayleigh–Jeans law of black-body radiation, and its failure at high frequency is what forced Planck's quantum.""",
 r"""導波管を長さ \(d\) だけ切り取って両端を金属で閉じると、進む波は行き来して定在波になります。こんどは場が両端の壁でも 0 でなければならないので、\(\beta\) も \(\beta=p\pi/d\) と量子化され、箱は周波数 \(f_{mnp}=\tfrac c2\sqrt{(m/a)^2+(n/b)^2+(p/d)^2}\) でしか鳴りません。

試す：ふたをドラッグして \(d\) を変えると、スペクトルがずれていく様子が見えます。\(p=0\) のモードは動かず、ほかは動きます。空洞波長計、クライストロン、マイクロ波フィルターの調整ねじはこの仕組みで働きます。

それぞれの添字の組には最大で二つの場の模様があります。\(d\) 方向の電場をもたない TE モードと、\(d\) 方向の磁場をもたない TM モードで、TE には \(p\ge1\)、TM には \(m,n\ge1\) が必要です。高さ \(b\) がいちばん短い辺である箱の最低次のモードは \(\mathrm{TE_{101}}\) です。\(a\) 方向に半波長が一つ、\(d\) 方向に一つで、電場は \(b\) を横切る向きで、中央で最大になります。

グラフでは、各周波数より下にあるモードの数も数えています。ヘルマン・ワイルは 1911 年に、高い周波数ではその数が形によらず箱の体積だけで決まり、\(N\approx8\pi Vf^3/3c^3\) に辺からの補正がつくことを証明しました。この数に 1 モードあたりのエネルギーをかけたものが黒体放射のレイリー・ジーンズの法則で、高い周波数でのその破綻がプランクの量子を必要としたのです。""",
 [('Resonant frequencies','共振周波数',r"f_{mnp}=\frac c2\sqrt{\Bigl(\frac ma\Bigr)^2+\Bigl(\frac nb\Bigr)^2+\Bigl(\frac pd\Bigr)^2}"),
  ('Allowed modes','許されるモード',r"\begin{aligned}\mathrm{TE}:&\ p\ge1,\ (m,n)\ne(0,0)\\\mathrm{TM}:&\ m,n\ge1\end{aligned}"),
  ('Number of modes','モードの数',r"N(f)\approx\frac{8\pi V}{3c^3}f^3-\frac{a+b+d}{c}f")],
 r'A WR-90 cavity 30 mm long resonates in \(\mathrm{TE_{101}}\) at \(\tfrac c2\sqrt{1/0.02286^2+1/0.030^2}=1.499\times10^8\times54.98=8.244\) GHz. To tune it to 10 GHz, solve \((2f/c)^2=1/a^2+1/d^2\): \(1/d^2=66.71^2-43.74^2=2537\ \mathrm{m^{-2}}\), so \(d=19.85\) mm. The next modes are \(\mathrm{TE_{102}}\) at \(\tfrac c2\sqrt{1/a^2+4/d^2}=11.95\) GHz and \(\mathrm{TE_{201}}\) at 14.03 GHz, so the fundamental is well isolated.',
 r'長さ 30 mm の WR-90 の空洞は、\(\mathrm{TE_{101}}\) で \(\tfrac c2\sqrt{1/0.02286^2+1/0.030^2}=1.499\times10^8\times54.98=8.244\) GHz で共振します。10 GHz に同調させるには \((2f/c)^2=1/a^2+1/d^2\) を解いて、\(1/d^2=66.71^2-43.74^2=2537\ \mathrm{m^{-2}}\)、\(d=19.85\) mm とします。次のモードは 11.95 GHz の \(\mathrm{TE_{102}}\) と 14.03 GHz の \(\mathrm{TE_{201}}\) なので、基本モードは十分に離れています。',
 r'The walls are perfect conductors, so every resonance is infinitely sharp; real copper gives a quality factor of several thousand. The figure draws the electric field at its peak; a quarter cycle later it is zero and the energy sits in the magnetic field. Field strokes are scaled for visibility, and two walls are cut away.',
 r'壁は完全導体とするので、どの共振も無限に鋭くなります。本物の銅では Q 値は数千です。図は電場が最大の瞬間を描いています。4 分の 1 周期後には電場は 0 になり、エネルギーは磁場にあります。場の線は見やすいように縮尺し、二つの壁は切り取っています。',
 'Why does a longer cavity have more modes below a given frequency?','長い空洞ほど、ある周波数より下にあるモードが多いのはなぜですか？',
 r'Each mode is a point \((m/a,n/b,p/d)\) on a lattice, and the modes below \(f\) are the points inside a sphere of radius \(2f/c\). A longer \(d\) packs the lattice more densely along one axis, so more points fit: the count grows with the volume.',
 r'各モードは格子上の点 \((m/a,n/b,p/d)\) で、\(f\) より下のモードは半径 \(2f/c\) の球の中の点です。\(d\) が長いと格子は一つの軸に沿って密になり、より多くの点が収まります。数は体積とともに増えるのです。',
 [p('d',r'Length \(d\) (mm)',r'長さ \(d\)（mm）',10,60,0.5,30),p('sel','Mode, in order of frequency','モード（周波数の低い順）',0,80,1,0)])])
