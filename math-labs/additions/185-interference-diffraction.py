# Addition by hand: interference and diffraction (exec'd by build.py). Labs 1 and 3 are 3D.
add_expansion('interference-diffraction','Interference and diffraction: gratings, Fraunhofer and Fresnel','干渉と回折：回折格子、フラウンホーファー、フレネル',r"""Light bends round edges and spreads behind every opening, and where waves from different parts of an opening meet they add with their phases, so that the pattern on a screen is the interference of everything that got through. Huygens imagined each point of a wavefront as a source of secondary wavelets, Fresnel made the idea quantitative in 1818 by adding the wavelets with their phases, and Kirchhoff later derived it from the wave equation.

Two limits organize the subject. Far from the opening, or in the focal plane of a lens, the phase across the aperture varies linearly with position and the field is the Fourier transform of the aperture: this is Fraunhofer diffraction, governed by the ratio of wavelength to size, \(\theta\sim\lambda/a\). Closer in, the phase also has a quadratic part, the aperture is divided into Fresnel zones whose contributions alternate in sign, and what matters is the Fresnel number \(N_F=a^2/\lambda z\).

Many regularly spaced openings turn diffraction into a measuring instrument. A grating with \(N\) lines a distance \(d\) apart sends each wavelength into sharp principal maxima at \(d\sin\theta=m\lambda\), each \(N\) times narrower than the pattern of one slit, and it can separate two wavelengths whose ratio differs from 1 by \(1/mN\). The same mathematics sets the resolution of every telescope and microscope, through the Airy disk of a circular aperture, and decides the spacing of atoms in a crystal from the angles of X-ray reflections.

The experiments put a grating on a spectrometer table and split the two yellow lines of sodium, compute Fraunhofer patterns as Fourier transforms of slits, circles and pairs of holes, and slide a screen along an optical rail behind a hole and a disk to find the Poisson spot.""",r"""光は縁のまわりで曲がり、どの開口の後ろでも広がります。開口のさまざまな部分から来た波が出会うと位相とともに足し合わされるので、スクリーン上の模様は通り抜けたものすべての干渉です。ホイヘンスは波面の各点を二次波の源と考え、フレネルは 1818 年に二次波を位相とともに足し合わせてこの考えを定量的にし、のちにキルヒホッフがそれを波動方程式から導きました。

この分野は二つの極限で整理されます。開口から遠く、あるいはレンズの焦点面では、開口にわたる位相は位置に対して線形に変わり、場は開口のフーリエ変換になります。これがフラウンホーファー回折で、波長と大きさの比 \(\theta\sim\lambda/a\) で決まります。もっと近くでは位相に 2 次の部分も加わり、開口は寄与の符号が交互に変わるフレネル帯に分かれ、効くのはフレネル数 \(N_F=a^2/\lambda z\) です。

規則正しく並んだたくさんの開口は、回折を測定器に変えます。間隔 \(d\) で \(N\) 本の線をもつ回折格子は、各波長を \(d\sin\theta=m\lambda\) の鋭い主極大に送り、それは一つのスリットの模様より \(N\) 倍細く、比が 1 から \(1/mN\) だけずれた二つの波長を分けられます。同じ数学が、円形開口のエアリーディスクを通じてあらゆる望遠鏡と顕微鏡の分解能を決め、X 線の反射角から結晶の原子間隔を決めます。

ここでの実験では、分光計の台に回折格子を置いてナトリウムの 2 本の黄色い線を分け、スリット・円・二つの穴のフラウンホーファー模様をフーリエ変換として計算し、光学レールの上で穴と円板の後ろのスクリーンを動かしてポアソンの斑点を見つけます。""",'physics','Waves and superposition, phase and path difference; the Fourier transform; complex exponentials; geometrical optics and lenses','波と重ね合わせ、位相と経路差、フーリエ変換、複素指数関数、幾何光学とレンズ','MIT OpenCourseWare · 8.03SC Physics III: Vibrations and Waves (interference and diffraction)','https://ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/',[
L('id-grating','1. The grating spectrometer: orders, sharpness and resolving power','1. 回折格子分光計：次数、鋭さ、分解能',
 r"""A transmission grating is a glass plate ruled with \(N\) parallel lines a distance \(d\) apart, a few hundred to a few thousand per millimeter. Light of wavelength \(\lambda\) falling straight on it leaves each slit with a phase that depends on direction, and neighboring slits differ by \(\varphi=2\pi d\sin\theta/\lambda\).

Try: Change the number of illuminated lines and the ruling; Play rebuilds the pattern one slit at a time.

Adding \(N\) equal phasors gives the grating factor \(\big[\sin(N\varphi/2)/N\sin(\varphi/2)\big]^2\), multiplied by the diffraction pattern of one slit of width \(a\). Wherever \(\varphi\) is a whole multiple of \(2\pi\), all \(N\) phasors line up and the intensity is \(N^2\) times that of one slit: these are the principal maxima, at \(d\sin\theta=m\lambda\). Between them the phasors curl round and nearly cancel.

A principal maximum is narrow because a small turn away from it, one that adds a phase of \(2\pi/N\) per slit, closes the polygon of phasors completely: its half-width to the first zero is \(\Delta\theta=\lambda/Nd\cos\theta\). Two wavelengths are resolved, by Rayleigh's criterion, when the maximum of one falls on the first zero of the other, which gives the resolving power \(\lambda/\Delta\lambda=mN\).

The sodium lamp is the classic test: its yellow light is a doublet at \(588.995\) nm and \(589.592\) nm, with the shorter line about twice as bright, so splitting it needs \(mN\ge987\). The experiment is a spectrometer table: a collimator brings the lamp's slit to the grating, and a telescope on an arm swings round to catch the orders. Drag the telescope round the table; its view is the zoomed graph, in arcminutes about the doublet.""",
 r"""透過型回折格子は、間隔 \(d\) の \(N\) 本の平行な線を刻んだガラス板で、線は 1 ミリメートルあたり数百から数千本です。波長 \(\lambda\) の光がまっすぐ当たると、各スリットからは方向に応じた位相で光が出て、隣り合うスリットの位相差は \(\varphi=2\pi d\sin\theta/\lambda\) です。

試す：照らされる線の数と刻線の密度を変えてください。再生すると、スリットを一つずつ加えて模様を組み立て直します。

等しい \(N\) 個のフェーザーを足すと格子因子 \(\big[\sin(N\varphi/2)/N\sin(\varphi/2)\big]^2\) が得られ、それに幅 \(a\) の一つのスリットの回折模様がかかります。\(\varphi\) が \(2\pi\) の整数倍のところでは \(N\) 個のフェーザーがすべてそろい、強度は一つのスリットの \(N^2\) 倍になります。これが主極大で、\(d\sin\theta=m\lambda\) にあります。その間ではフェーザーが丸まり、ほとんど打ち消し合います。

主極大が細いのは、そこからわずかに向きを変えてスリットごとに位相 \(2\pi/N\) を加えると、フェーザーの多角形が完全に閉じるからです。最初の零点までの半幅は \(\Delta\theta=\lambda/Nd\cos\theta\) です。レイリーの基準によれば、一方の極大が他方の最初の零点に重なるとき二つの波長は分解され、分解能 \(\lambda/\Delta\lambda=mN\) が得られます。

古典的な試験はナトリウムランプです。その黄色い光は \(588.995\) nm と \(589.592\) nm の二重線で、短い方が約 2 倍明るく、分けるには \(mN\ge987\) が必要です。実験は分光計の台です。コリメーターがランプのスリットの光を回折格子へ送り、腕の上の望遠鏡が回って各次数をとらえます。望遠鏡を台のまわりでドラッグしてください。その視野が、二重線のまわりを分角で拡大したグラフです。""",
 [('Intensity','強度',r"\begin{aligned}I(\theta)={}&I_1\,\mathrm{sinc}^2\!\Big(\frac{\pi a\sin\theta}{\lambda}\Big)\\&\bigg[\frac{\sin(N\varphi/2)}{\sin(\varphi/2)}\bigg]^2\end{aligned}"),
  ('Phase between slits','隣り合うスリットの位相差',r"\varphi=\frac{2\pi d\sin\theta}{\lambda}"),
  ('Principal maxima','主極大',r"d\sin\theta_m=m\lambda"),
  ('Half-width of a maximum','主極大の半幅',r"\Delta\theta=\frac{\lambda}{Nd\cos\theta}"),
  ('Resolving power','分解能',r"\frac{\lambda}{\Delta\lambda}=mN")],
 r"A grating of 600 lines/mm has \(d=1.667\ \mu\)m. The second order of sodium is at \(\sin\theta=2\times0.5893/1.667=0.707\), \(\theta=45.0^\circ\), and the doublet is spread by \(d\theta/d\lambda=m/d\cos\theta=1.70\times10^{-3}\) rad/nm, so the two lines are \(1.01\times10^{-3}\) rad \(=3.5\) arcminutes apart. With \(N=600\) lines illuminated, \(mN=1200>987\): the lines are resolved, each \(\lambda/Nd\cos\theta=0.83\times10^{-3}\) rad from its peak to its first zero. In first order, \(mN=600\), they merge.",
 r"600 本/mm の回折格子は \(d=1.667\ \mu\)m です。ナトリウムの 2 次は \(\sin\theta=2\times0.5893/1.667=0.707\)、\(\theta=45.0^\circ\) にあり、二重線は \(d\theta/d\lambda=m/d\cos\theta=1.70\times10^{-3}\) rad/nm で広がるので、2 本の線は \(1.01\times10^{-3}\) rad \(=3.5\) 分角離れます。照らされる線が \(N=600\) 本なら \(mN=1200>987\) で、線は分解されます。それぞれピークから最初の零点まで \(\lambda/Nd\cos\theta=0.83\times10^{-3}\) rad です。1 次では \(mN=600\) で、2 本は重なります。",
 r"The formula assumes a plane wave at normal incidence and identical, equally spaced slits; ruling errors put faint ghost lines beside the real ones. Each line of a real lamp has its own width, which no grating can beat. The beams in the 3D view are drawn to their true angles but their widths are not to scale; the zoomed graph is the quantitative view. Both lines are drawn in one yellow.",
 r"式は垂直に入射する平面波と、等間隔で同一のスリットを仮定しています。刻線の誤差があると、本物の線のそばに淡いゴーストが出ます。実際のランプの線にはそれぞれ固有の幅があり、どんな回折格子もそれより細くはできません。3D 図の光線は正しい角度で描いていますが、幅は縮尺どおりではありません。定量的なのは拡大したグラフです。2 本の線は同じ黄色で描いています。",
 'Why does using a higher order resolve a doublet with the same grating?','同じ回折格子で、高い次数を使うと二重線を分解できるのはなぜですか？',
 r"The angular separation grows as \(m/d\cos\theta\), faster than the width of each line, which depends only on \(N\) and \(\cos\theta\); their ratio gives \(\lambda/\Delta\lambda=mN\). Higher orders are fainter and overlap other orders, which limits how far this goes.",
 r"角度の差は \(m/d\cos\theta\) に比例して大きくなり、\(N\) と \(\cos\theta\) だけで決まる各線の幅より速く増えます。その比が \(\lambda/\Delta\lambda=mN\) です。高い次数は暗く、ほかの次数と重なるので、これには限りがあります。",
 [p('arm',r'Telescope angle \(\theta\) (°)',r'望遠鏡の角度 \(\theta\)（°）',-80,80,0.1,45),p('N',r'Lines illuminated \(N\)',r'照らされる線の数 \(N\)',2,1500,1,600),p('lpm','Ruling (lines per mm)','刻線の密度（本/mm）',100,1200,50,600)]),
L('id-fraunhofer','2. Fraunhofer diffraction: the pattern is the Fourier transform','2. フラウンホーファー回折：模様はフーリエ変換',
 r"""Far from an aperture, the waves arriving in direction \((\theta_x,\theta_y)\) from a point \((x,y)\) of the opening carry an extra path \(x\sin\theta_x+y\sin\theta_y\), and nothing else about the position matters. The field is therefore the two-dimensional Fourier transform of the aperture function \(A(x,y)\), evaluated at the spatial frequencies \(f_x=\sin\theta_x/\lambda\), \(f_y=\sin\theta_y/\lambda\), and the intensity is its squared modulus.

Try: Drag the gold handle on the aperture to change its size; the pattern is drawn on a logarithmic brightness scale so that the faint rings show, and the profile below is linear.

Everything familiar about Fourier transforms becomes something you can see. Narrow features spread wide: a square of side \(a\) gives \(\mathrm{sinc}^2(\pi af_x)\,\mathrm{sinc}^2(\pi af_y)\), with its first zeros at \(\theta=\lambda/a\), and shrinking the square widens the pattern. A long rectangle spreads mostly across its short side.

A circle of diameter \(D\) has the transform \(2J_1(x)/x\) with \(x=\pi D\sin\theta/\lambda\), the Airy pattern, whose first dark ring is at \(\sin\theta=1.22\lambda/D\) and which keeps \(83.8\%\) of the light in the central disk. A telescope's secondary mirror blocks the middle of the aperture: an annulus moves light from the central disk into the rings while making the central disk slightly narrower.

Two small holes a distance \(s\) apart give the pattern of one hole crossed by Young's fringes of spacing \(\lambda/s\), because the aperture is a hole convolved with two points and the transform of a convolution is a product. The pattern does not depend on where the aperture sits, only on its shape, since a shift only changes the phase.""",
 r"""開口から遠くでは、開口の点 \((x,y)\) から方向 \((\theta_x,\theta_y)\) へ届く波は余分な経路 \(x\sin\theta_x+y\sin\theta_y\) をもち、位置についてそれ以外は何も効きません。したがって場は開口関数 \(A(x,y)\) の 2 次元フーリエ変換を空間周波数 \(f_x=\sin\theta_x/\lambda\)、\(f_y=\sin\theta_y/\lambda\) で評価したもので、強度はその絶対値の 2 乗です。

試す：開口の金色のハンドルをドラッグして大きさを変えてください。淡い輪が見えるように模様は対数の明るさで描き、下の断面は線形で描いています。

フーリエ変換についてのおなじみの性質が、すべて目に見えるものになります。細い形は広く広がります。一辺 \(a\) の正方形は \(\mathrm{sinc}^2(\pi af_x)\,\mathrm{sinc}^2(\pi af_y)\) を与え、最初の零点は \(\theta=\lambda/a\) にあり、正方形を小さくすると模様は広がります。細長い長方形は、主に短い辺の方向に広がります。

直径 \(D\) の円の変換は \(x=\pi D\sin\theta/\lambda\) として \(2J_1(x)/x\) で、これがエアリー模様です。最初の暗い輪は \(\sin\theta=1.22\lambda/D\) にあり、光の \(83.8\%\) が中心の円盤に入ります。望遠鏡の副鏡は開口の中央をふさぎます。輪帯は中心の円盤の光を輪へ移し、同時に中心の円盤をわずかに細くします。

距離 \(s\) 離れた二つの小さな穴は、一つの穴の模様に間隔 \(\lambda/s\) のヤングの縞が重なった模様を与えます。開口は一つの穴と二つの点のたたみ込みで、たたみ込みの変換は積だからです。模様は開口の位置にはよらず形だけで決まります。平行移動は位相を変えるだけだからです。""",
 [('Far field','遠方の場',r"\begin{aligned}&U(\theta_x,\theta_y)\\&\quad\propto\iint A(x,y)\,e^{-2\pi i(f_xx+f_yy)}\,dx\,dy\end{aligned}"),
  ('Spatial frequency','空間周波数',r"f=\frac{\sin\theta}{\lambda}"),
  ('Square','正方形',r"\mathrm{sinc}(\pi af_x)\,\mathrm{sinc}(\pi af_y)"),
  ('Circle','円',r"\frac{2J_1(\pi Df)}{\pi Df}"),
  ('First dark ring','最初の暗い輪',r"\sin\theta_1=1.22\frac{\lambda}{D}")],
 r"The pupil of a human eye in daylight is about \(D=3\) mm. At \(\lambda=550\) nm its Airy disk has radius \(1.22\times550\ \text{nm}/3\ \text{mm}=2.2\times10^{-4}\) rad, about \(0.77\) arcminutes, close to the spacing of cones in the fovea. A square of side \(a=100\ \mu\)m at \(633\) nm has its first zeros at \(6.3\) mrad, \(6.3\) mm away on a screen \(1\) m behind it.",
 r"昼間の人の目の瞳孔は約 \(D=3\) mm です。\(\lambda=550\) nm ではエアリーディスクの半径は \(1.22\times550\ \text{nm}/3\ \text{mm}=2.2\times10^{-4}\) rad、約 \(0.77\) 分角で、中心窩の錐体の間隔に近い値です。一辺 \(a=100\ \mu\)m の正方形は \(633\) nm で最初の零点が \(6.3\) mrad にあり、\(1\) m 後ろのスクリーンでは \(6.3\) mm 離れています。",
 r"Fraunhofer diffraction needs the Fresnel number \(a^2/\lambda z\) to be small, or a lens to bring the far field to its focal plane. The angles here are small, so \(\sin\theta\approx\theta\). The pattern shows intensity only; the phase of the transform, which a hologram records, is lost when the light is detected.",
 r"フラウンホーファー回折には、フレネル数 \(a^2/\lambda z\) が小さいか、レンズで遠方の場を焦点面にもってくることが必要です。ここでの角度は小さいので \(\sin\theta\approx\theta\) です。模様は強度だけを示しています。ホログラムが記録する変換の位相は、光を検出すると失われます。",
 'If the aperture is moved sideways, what happens to the Fraunhofer pattern?','開口を横に動かすと、フラウンホーファー模様はどうなりますか？',
 r"Nothing visible. A shift by \(x_0\) multiplies the transform by \(e^{-2\pi if_xx_0}\), a phase of modulus one, so the intensity is unchanged. The pattern moves only if the incident light or the screen tilts.",
 r"目に見える変化はありません。\(x_0\) だけずらすと変換に絶対値 1 の位相 \(e^{-2\pi if_xx_0}\) がかかるだけなので、強度は変わりません。模様が動くのは入射光かスクリーンが傾いたときだけです。",
 [c('shape','Aperture','開口',0,4,1,2,[['Square','正方形'],['Slit','スリット'],['Circle','円'],['Annulus','輪帯'],['Two holes','二つの穴']]),p('a',r'Size \(a\) (μm)',r'大きさ \(a\)（μm）',20,300,1,100),p('lam',r'Wavelength \(\lambda\) (nm)',r'波長 \(\lambda\)（nm）',400,700,1,633)]),
L('id-fresnel','3. Fresnel zones and the Poisson spot','3. フレネル帯とポアソンの斑点',
 r"""Close to an aperture the far-field picture fails, because the path from a point of the opening to the screen also depends quadratically on its distance \(\rho\) from the axis, \(\rho^2/2z\). Seen from a point on the axis, the aperture divides into Fresnel zones, rings whose path lengths differ by successive half-wavelengths; the \(n\)th zone ends at radius \(\sqrt{n\lambda z}\).

Try: Drag the screen along the rail.

All zones have the same area, and adjacent zones send nearly equal waves in opposite phase. A circular hole of radius \(a\) holds \(N_F=a^2/\lambda z\) zones, and the on-axis field is the sum of their contributions, which in the Fresnel approximation is exact and simple: \(I/I_0=4\sin^2(\pi N_F/2)\). With one zone open the center is four times brighter than with no aperture at all; with two it is dark. Moving the screen changes \(N_F\), and the center of the pattern blinks between bright and dark.

An opaque disk is the complement of the hole: by Babinet's principle its field is the unobstructed wave minus the hole's field, and on the axis that gives \(I/I_0=1\) at every distance. There is always a bright spot in the middle of the shadow. Poisson raised this in 1818 as an absurd consequence of Fresnel's theory, Arago looked and found the spot, and it is called both Poisson's and Arago's.

Off the axis the field is the Fresnel–Kirchhoff integral \(U(r)=\frac{2\pi}{i\lambda z}e^{i\pi r^2/\lambda z}\int_0^aJ_0(2\pi r\rho/\lambda z)\,e^{i\pi\rho^2/\lambda z}\rho\,d\rho\), computed here numerically. The bench is a helium-neon laser, its beam expanded, an aperture or a ball bearing on a glass slide, and a white screen on an optical rail.""",
 r"""開口の近くでは遠方の描像は成り立ちません。開口の点からスクリーンまでの経路が、軸からの距離 \(\rho\) にも 2 次の項 \(\rho^2/2z\) で依存するからです。軸上の点から見ると、開口はフレネル帯に分かれます。経路長が半波長ずつ違う輪で、\(n\) 番目の帯は半径 \(\sqrt{n\lambda z}\) で終わります。

試す：スクリーンをレールに沿ってドラッグしてください。

どの帯も面積は同じで、隣り合う帯はほぼ等しく逆位相の波を送ります。半径 \(a\) の円い穴には \(N_F=a^2/\lambda z\) 個の帯が入り、軸上の場はその寄与の和です。フレネル近似ではそれは厳密で簡単で、\(I/I_0=4\sin^2(\pi N_F/2)\) です。帯が一つだけ開いていると、中心は開口がまったくないときの 4 倍明るく、二つなら暗くなります。スクリーンを動かすと \(N_F\) が変わり、模様の中心が明暗を繰り返します。

不透明な円板は穴の補集合です。バビネの原理により、その場はさえぎるもののない波から穴の場を引いたもので、軸上ではどの距離でも \(I/I_0=1\) になります。影の真ん中にはいつも明るい点があるのです。ポアソンは 1818 年にこれをフレネルの理論のばかげた帰結として持ち出し、アラゴが見て斑点を見つけました。それでポアソンの斑点ともアラゴの斑点とも呼ばれます。

軸から外れた場はフレネル・キルヒホッフ積分 \(U(r)=\frac{2\pi}{i\lambda z}e^{i\pi r^2/\lambda z}\int_0^aJ_0(2\pi r\rho/\lambda z)\,e^{i\pi\rho^2/\lambda z}\rho\,d\rho\) で、ここでは数値的に計算しています。実験台は、ビームを広げたヘリウムネオンレーザー、開口またはガラス板の上の鋼球、光学レールの上の白いスクリーンです。""",
 [('Fresnel number','フレネル数',r"N_F=\frac{a^2}{\lambda z}"),
  ('Edge of a zone','帯の端の半径',r"r_n=\sqrt{n\lambda z}"),
  ('Center behind a hole','穴の後ろの中心',r"\frac{I_{\rm hole}(0)}{I_0}=4\sin^2\frac{\pi N_F}{2}"),
  ('Poisson spot','ポアソンの斑点',r"\begin{aligned}&U_{\rm disk}=U_0-U_{\rm hole}\\&\quad\Rightarrow\ \frac{I_{\rm disk}(0)}{I_0}=1\end{aligned}")],
 r"A hole of radius \(a=1\) mm lit by a helium-neon laser, \(\lambda=633\) nm, has \(N_F=1\) on a screen at \(z=a^2/\lambda=1.58\) m, where the center is four times the incident intensity; at \(z=0.79\) m, \(N_F=2\) and the center is dark. Replace the hole by a 2 mm ball bearing and the center of its shadow is as bright as the unobstructed beam at every distance, in a spot about \(\lambda z/a\) across, \(1.0\) mm at \(1.58\) m.",
 r"ヘリウムネオンレーザー（\(\lambda=633\) nm）で照らした半径 \(a=1\) mm の穴は、\(z=a^2/\lambda=1.58\) m のスクリーンで \(N_F=1\) となり、中心は入射光の 4 倍の強度です。\(z=0.79\) m では \(N_F=2\) で中心は暗くなります。穴を直径 2 mm の鋼球に替えると、影の中心はどの距離でもさえぎるもののないビームと同じ明るさで、斑点の大きさは約 \(\lambda z/a\)、\(1.58\) m では \(1.0\) mm です。",
 r"The Fresnel approximation needs \(z\) large compared with \(a\) and the transverse scales of the pattern, which holds on this bench. A real disk must be very round, and the incident wave very uniform, for the spot to be bright: edge roughness of a fraction of a Fresnel zone washes it out. The screen pattern is computed for monochromatic light and drawn with a gamma that brings out faint rings.",
 r"フレネル近似には、\(z\) が \(a\) や模様の横の大きさより十分大きいことが必要で、この実験台ではそれが成り立っています。斑点が明るく見えるには、実際の円板がとても丸く、入射波がとても一様でなければなりません。縁の凹凸がフレネル帯の一部ほどもあると斑点は消えてしまいます。スクリーンの模様は単色光について計算し、淡い輪が見えるようにガンマ補正して描いています。",
 'Why does the center of the shadow of a disk stay bright at every distance, while the center behind a hole blinks?','円板の影の中心はどの距離でも明るいままなのに、穴の後ろの中心が明滅するのはなぜですか？',
 r"Behind the hole the center receives the first \(N_F\) zones, whose sum alternates as \(N_F\) passes whole numbers. Behind the disk it receives all the zones outside the disk, and an infinite alternating series of nearly equal terms sums to half of its first term, the same as an unobstructed wave, whatever zone it starts at.",
 r"穴の後ろの中心は最初の \(N_F\) 個の帯を受け取り、その和は \(N_F\) が整数を通るたびに交互に変わります。円板の後ろでは円板の外側のすべての帯を受け取り、ほぼ等しい項の無限交代級数は、どの帯から始まっても最初の項の半分、つまりさえぎるもののない波と同じ値になります。",
 [c('obj','Obstacle','障害物',0,1,1,0,[['Circular hole','円い穴'],['Opaque disk','不透明な円板']]),p('a',r'Radius \(a\) (mm)',r'半径 \(a\)（mm）',0.25,1.5,0.05,1),p('z',r'Screen distance \(z\) (m)',r'スクリーンまでの距離 \(z\)（m）',0.1,4,0.01,1.58)])])
