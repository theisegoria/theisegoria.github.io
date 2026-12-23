# Addition by hand: Fourier optics (exec'd by build.py). Lab 1 is 3D.
add_expansion('fourier-optics','Fourier optics: lenses, resolution and holography','フーリエ光学：レンズ・解像・ホログラフィー',r"""A lens does more than bend rays: in its back focal plane it computes, at the speed of light, the two-dimensional Fourier transform of whatever field lies in its front focal plane. Fourier optics treats light as a superposition of plane waves, each a spatial frequency of the field, and an optical system as a filter acting on those frequencies.

A plane wave tilted at angle \(\theta\) carries the spatial frequency \(f=\sin\theta/\lambda\), a lens brings every plane wave of one direction to one point of its focal plane at \(u=\lambda f_Lf\), and so the light in the focal plane is a map of the object's spectrum. Two lenses one after the other, the 4f system, transform twice and return an inverted copy of the object, with the spectrum laid out in between where it can be cut.

Ernst Abbe understood in 1873 that this is how a microscope forms an image: the object diffracts the light into orders, the objective collects some of them, and the image is rebuilt only from what was collected, so detail finer than \(\lambda/\mathrm{NA}\) is lost because its orders miss the lens.

Blocking or shifting parts of the spectrum on purpose is spatial filtering: it removes the mesh from a picture, shows edges by dark field, and makes transparent cells visible by phase contrast. Recording the spectrum's phase as well as its intensity is the idea of holography: interfere the light from an object with a reference beam, record the fringes, and the fringes, lit again by the reference, diffract light that is the object's wave once more.

The experiments slide a card through the focal plane of a 4f bench, filter the spectrum of a wire mesh as Abbe and Porter did, and record and replay the hologram of a point.""",r"""レンズは光線を曲げるだけではありません。前側焦点面にある場の 2 次元フーリエ変換を、後側焦点面で光の速さで計算します。フーリエ光学は光を平面波の重ね合わせとして扱い、それぞれの平面波は場の一つの空間周波数で、光学系はその周波数に働くフィルターです。

角 \(\theta\) だけ傾いた平面波は空間周波数 \(f=\sin\theta/\lambda\) をもち、レンズは同じ方向の平面波をすべて焦点面の一点 \(u=\lambda f_Lf\) に集めるので、焦点面の光は物体のスペクトルの地図になります。二つのレンズを続けた 4f 系は 2 回変換して物体の倒立した写しを返し、その間にはスペクトルが広がっていて、そこを切り取れます。

エルンスト・アッベは 1873 年に、顕微鏡はこうして像を作ると理解しました。物体は光を各次数に回折し、対物レンズがその一部を集め、像は集めたものだけから組み立て直されます。\(\lambda/\mathrm{NA}\) より細かい細部は、その次数がレンズに入らないので失われます。

スペクトルの一部を意図的にさえぎったりずらしたりするのが空間フィルタリングで、写真から網目を消し、暗視野で縁を見せ、位相差で透明な細胞を見えるようにします。スペクトルの強度だけでなく位相も記録するのがホログラフィーの考え方です。物体からの光を参照光と干渉させて縞を記録すると、その縞をもう一度参照光で照らしたとき、縞が回折する光は再び物体の波になります。

ここでの実験では、4f の光学台の焦点面にカードを通し、アッベとポーターのように金網のスペクトルにフィルターをかけ、一点のホログラムを記録して再生します。""",'physics','The Fourier transform in two dimensions and the convolution theorem; diffraction and interference; thin lenses; complex exponentials','2 次元フーリエ変換とたたみ込み定理、回折と干渉、薄いレンズ、複素指数関数','MIT OpenCourseWare · 2.71 Optics (Spring 2009), Fourier optics and holography','https://ocw.mit.edu/courses/2-71-optics-spring-2009/',[
L('fo-4f','1. A lens as a Fourier transformer: the 4f system','1. フーリエ変換器としてのレンズ：4f 系',
 r"""Put a transparency \(t(\xi,\eta)\) in the front focal plane of a lens of focal length \(f\) and light it with a plane wave. Each spatial frequency of the transparency sends a plane wave off at its own angle, \(\sin\theta=\lambda f_\xi\), and the lens focuses every plane wave to a point of its back focal plane, at \(u=\lambda ff_\xi\).

Try: Drag the card along the rail through the Fourier plane and watch the spots focus and blur.

Adding the waves from every point of the object with their phases shows that the field there is exactly the Fourier transform, \(U(u,v)\propto T\big(u/\lambda f,\,v/\lambda f\big)\), with no extra phase. A grating of period \(p\) has frequencies \(m/p\) and becomes a row of bright spots \(\lambda f/p\) apart; a square wire mesh becomes a square lattice of spots; a round hole becomes an Airy pattern.

Away from the focal plane the transform blurs. The exact result for a card at distance \(d\) behind the lens is \(U_d(u)\propto\int t(\xi)\,e^{i\pi(f-d)\xi^2/\lambda f^2}e^{-2\pi i\xi u/\lambda f}d\xi\): the transform of the object times a quadratic phase that vanishes only at \(d=f\), which is why the spots are sharpest there.

A second identical lens a focal length further on transforms again, and since transforming twice gives \(t(-\xi,-\eta)\), an inverted image appears in its back focal plane, \(4f\) from the object. Between the lenses the spectrum is laid out in space, and anything placed there filters it: this is the basis of the next experiment.

The bench here is a helium-neon laser with a beam expander, the transparency, two lenses of \(f=100\) mm, a frosted card on its own carrier and a camera screen at the image.""",
 r"""焦点距離 \(f\) のレンズの前側焦点面に透過物体 \(t(\xi,\eta)\) を置き、平面波で照らします。透過物体の各空間周波数はそれぞれの角度 \(\sin\theta=\lambda f_\xi\) で平面波を送り出し、レンズはどの平面波も後側焦点面の一点 \(u=\lambda ff_\xi\) に集めます。

試す：カードをレールに沿ってフーリエ面に通し、点が鋭くなったりぼやけたりするのを見てください。

物体のすべての点からの波を位相とともに足し合わせると、そこでの場はちょうどフーリエ変換 \(U(u,v)\propto T\big(u/\lambda f,\,v/\lambda f\big)\) で、余分な位相もないことがわかります。周期 \(p\) の格子は周波数 \(m/p\) をもち、間隔 \(\lambda f/p\) の明るい点の列になります。正方形の金網は点の正方格子に、円い穴はエアリー模様になります。

焦点面から離れると変換はぼやけます。レンズの後ろ距離 \(d\) のカードについての厳密な結果は \(U_d(u)\propto\int t(\xi)\,e^{i\pi(f-d)\xi^2/\lambda f^2}e^{-2\pi i\xi u/\lambda f}d\xi\) です。物体に 2 次の位相をかけたものの変換で、その位相は \(d=f\) でだけ消えるので、点はそこで最も鋭くなります。

さらに焦点距離一つ分先の同じ 2 枚目のレンズがもう一度変換し、2 回変換すると \(t(-\xi,-\eta)\) になるので、物体から \(4f\) のその後側焦点面に倒立像が現れます。レンズの間ではスペクトルが空間に広がっていて、そこに置いたものはスペクトルにフィルターをかけます。これが次の実験の基礎です。

ここでの光学台は、ビームエキスパンダー付きのヘリウムネオンレーザー、透過物体、\(f=100\) mm の 2 枚のレンズ、専用の台に載せたすりガラスのカード、像の位置のカメラのスクリーンです。""",
 [('Field in the focal plane','焦点面の場',r"\begin{aligned}&U_f(u,v)\\&\quad=\frac{1}{i\lambda f}\iint t(\xi,\eta)\,e^{-2\pi i(\xi u+\eta v)/\lambda f}\,d\xi\,d\eta\end{aligned}"),
  ('Spots of a grating','格子の点の位置',r"u_m=\frac{m\lambda f}{p}"),
  ('Field away from the focus','焦点面から離れた場',r"\begin{aligned}&U_d(u)\\&\quad\propto\int t(\xi)\,e^{i\pi(f-d)\xi^2/\lambda f^2}e^{-2\pi i\xi u/\lambda f}\,d\xi\end{aligned}"),
  ('Inverted image','倒立像',r"U_{4f}(x)=t(-x)")],
 r"A grating of period \(p=200\ \mu\)m in red helium-neon light, \(\lambda=633\) nm, with \(f=100\) mm puts its orders \(\lambda f/p=0.317\) mm apart in the Fourier plane, so the first orders of a 50 lines/mm grating are a third of a millimeter from the zero order. A wire mesh of period \(100\ \mu\)m gives a square lattice of spots \(0.63\) mm apart.",
 r"周期 \(p=200\ \mu\)m の格子を赤いヘリウムネオン光（\(\lambda=633\) nm）と \(f=100\) mm で見ると、各次数はフーリエ面で \(\lambda f/p=0.317\) mm 間隔に並びます。50 本/mm の格子の 1 次は 0 次から 3 分の 1 ミリメートルのところにあります。周期 \(100\ \mu\)m の金網は \(0.63\) mm 間隔の点の正方格子を与えます。",
 r"The transform is exact in the paraxial approximation for a thin lens with an aperture large enough to pass every order; a real lens cuts off frequencies above about \(D/2\lambda f\) and adds aberrations. The card's pattern is computed on a grid of \(128\times128\) points across a 2 mm field and is drawn with a logarithmic brightness, so the zero order does not swamp the others. Components are drawn larger than life; distances along the rail are to scale.",
 r"変換は、すべての次数を通せるほど大きな開口の薄いレンズについて、近軸近似で厳密です。実際のレンズは約 \(D/2\lambda f\) より高い周波数を切り、収差も加えます。カードの模様は 2 mm の視野にわたる \(128\times128\) 点の格子で計算し、0 次がほかを覆い隠さないよう対数の明るさで描いています。部品は実物より大きく描いていて、レールに沿った距離は縮尺どおりです。",
 'Why is the image after the second lens upside down?','2 枚目のレンズの後の像が倒立しているのはなぜですか？',
 r"Each lens takes a Fourier transform, and transforming twice gives \(\mathcal F\mathcal F t(x)=t(-x)\): the frequencies are read out again with the same sign of the kernel, which reverses every coordinate. In ray terms, rays through the common focus cross the axis.",
 r"各レンズがフーリエ変換をとり、2 回変換すると \(\mathcal F\mathcal F t(x)=t(-x)\) になるからです。同じ符号の核で周波数をもう一度読み出すので、すべての座標が反転します。光線で言えば、共通の焦点を通る光線が軸を横切るのです。",
 [c('obj','Object','物体',0,2,1,1,[['Grating','格子'],['Wire mesh','金網'],['Round hole','円い穴']]),p('p',r'Period or hole size \(p\) (μm)',r'周期または穴の大きさ \(p\)（μm）',100,400,10,200),p('d',r'Card distance behind the lens \(d/f\)',r'レンズの後ろのカードの距離 \(d/f\)',0.6,1.4,0.01,1)]),
L('fo-abbe','2. Spatial filtering: Abbe and Porter','2. 空間フィルタリング：アッベとポーター',
 r"""Abbe's theory of the microscope says that an image is the interference of the diffraction orders that the objective collects, and in 1906 Porter turned it into a demonstration that still makes the point better than any argument. Image a fine wire mesh through a 4f system and put things in the Fourier plane, where the mesh's spectrum is a square lattice of spots \(T(f_x,f_y)\).

Try: Choose the object and the filter, and drag the gold handle on the filter to change its size; the spectrum is drawn on a logarithmic scale with the filter's opening outlined.

Whatever passes is transformed back, so the image is the inverse transform of \(T\cdot H\), where \(H\) is the filter: the image intensity is \(\big|\mathcal F^{-1}[T\,H]\big|^2\). A horizontal slit lets through only the spots on the horizontal axis, frequencies \((m/p,0)\), and the image becomes vertical lines: the horizontal wires vanish although nothing touched them. A vertical slit does the opposite.

A small hole that passes only the zero order leaves a uniform field, and a slightly larger one that passes the first ring returns a blurred mesh, the lowest-frequency sketch of it: a lens of small aperture can do no better, which is Abbe's resolution limit, \(\lambda/\mathrm{NA}\). A stop that blocks the zero order and passes the rest gives dark field, in which the background turns black and every edge lights up, because a uniform region has no high frequencies to pass.

The mesh with a letter behind it shows the practical use: the letter is broad and lives near the center of the spectrum, the mesh is fine and lives in the outer spots, so a pinhole keeps the letter and removes the mesh, which is how a photograph's halftone screen is removed optically.""",
 r"""アッベの顕微鏡の理論によれば、像は対物レンズが集めた回折次数の干渉です。1906 年にポーターはそれを実演に変え、その実演は今でもどんな議論よりよくこの点を示します。細かい金網を 4f 系で結像し、金網のスペクトルが点の正方格子 \(T(f_x,f_y)\) になっているフーリエ面にものを置きます。

試す：物体とフィルターを選び、フィルターの金色のハンドルをドラッグして大きさを変えてください。スペクトルは対数目盛で描き、フィルターの開口を輪郭で示しています。

通り抜けたものは逆変換されるので、像は \(T\cdot H\) の逆変換です。\(H\) はフィルターで、像の強度は \(\big|\mathcal F^{-1}[T\,H]\big|^2\) です。水平なスリットは水平軸上の点、つまり周波数 \((m/p,0)\) だけを通し、像は縦の線になります。水平な針金は、何も触れていないのに消えてしまいます。縦のスリットはその逆です。

0 次だけを通す小さな穴は一様な場を残し、最初の輪を通す少し大きな穴はぼやけた金網、つまり最も低い周波数による下書きを返します。開口の小さなレンズはそれ以上のことはできず、これがアッベの分解能の限界 \(\lambda/\mathrm{NA}\) です。0 次をさえぎって残りを通す遮蔽板は暗視野を与え、背景は黒くなり、すべての縁が光ります。一様な部分には通すべき高い周波数がないからです。

後ろに文字がある金網は実用的な使い方を示します。文字は太くスペクトルの中央付近にあり、金網は細かく外側の点にあるので、ピンホールは文字を残して金網を取り除きます。写真の網点をこうして光学的に取り除くのです。""",
 [('Filtered image','フィルターを通した像',r"\begin{aligned}&I_{\rm image}(x,y)\\&\quad=\big|\mathcal F^{-1}\{T(f_x,f_y)\,H(f_x,f_y)\}\big|^2\end{aligned}"),
  ('Slit','スリット',r"H_{\rm slit}=\mathbf 1_{|f_y|\le w}"),
  ('Pinhole','ピンホール',r"H_{\rm pinhole}=\mathbf 1_{|f|\le r}"),
  ('Dark field','暗視野',r"H_{\rm dark\ field}=\mathbf 1_{|f|>r}"),
  ('Resolution limit','分解能の限界',r"d_{\min}\approx\frac{\lambda}{\mathrm{NA}}")],
 r"A mesh of period \(p=8\) pixels has its first orders \(1/8\) of the sampling frequency from the center, \(16\) pixels out in a \(128\)-pixel spectrum. A pinhole of radius \(10\) passes only the zero order and the mesh disappears; a radius of \(20\) passes the four nearest orders and the mesh returns as soft cosine ripples, \(\cos(2\pi x/p)+\cos(2\pi y/p)\).",
 r"周期 \(p=8\) ピクセルの金網では 1 次は中心からサンプリング周波数の \(1/8\)、\(128\) ピクセルのスペクトルで \(16\) ピクセル外側にあります。半径 \(10\) のピンホールは 0 次だけを通して金網は消え、半径 \(20\) では最も近い 4 つの次数が通って、金網はやわらかな余弦のさざ波 \(\cos(2\pi x/p)+\cos(2\pi y/p)\) として戻ってきます。",
 r"The computation uses a discrete Fourier transform on a periodic \(128\times128\) grid, which is what a 4f system does with coherent light up to the size of its lenses; with incoherent light a system filters intensities, not amplitudes, and the rules change. Phase objects and phase filters (Zernike's phase contrast) are not shown. The spectrum and the images are normalized separately.",
 r"計算は周期的な \(128\times128\) の格子上の離散フーリエ変換を使っていて、これはコヒーレントな光での 4f 系がレンズの大きさの範囲でしていることです。インコヒーレントな光では系は振幅ではなく強度にフィルターをかけ、規則が変わります。位相物体と位相フィルター（ゼルニケの位相差）は扱っていません。スペクトルと像はそれぞれ別に規格化しています。",
 'Why does a horizontal slit in the Fourier plane erase the horizontal wires of the mesh?','フーリエ面の水平なスリットが、金網の水平な針金を消すのはなぜですか？',
 r"Horizontal wires vary only in \(y\), so their spectrum lies on the vertical axis, at \((0,m/p)\). The horizontal slit blocks every spot with \(f_y\ne0\) except the zero order, so nothing that varies in \(y\) reaches the image.",
 r"水平な針金は \(y\) 方向にだけ変化するので、そのスペクトルは縦軸上の \((0,m/p)\) にあります。水平なスリットは 0 次以外の \(f_y\ne0\) の点をすべてさえぎるので、\(y\) 方向に変化するものは像に届きません。",
 [c('obj','Object','物体',0,2,1,0,[['Wire mesh','金網'],['Letter behind a mesh','金網の後ろの文字'],['Line grating','線格子']]),c('filt','Filter','フィルター',0,4,1,1,[['Open','なし'],['Horizontal slit','水平なスリット'],['Vertical slit','縦のスリット'],['Pinhole (low pass)','ピンホール（低域通過）'],['Central stop (dark field)','中央遮蔽（暗視野）']]),p('r',r'Filter size \(r\) (frequency pixels)',r'フィルターの大きさ \(r\)（周波数ピクセル）',1,40,1,4)]),
L('fo-hologram','3. A hologram recorded and replayed','3. ホログラムの記録と再生',
 r"""A photograph records intensity and throws away phase, so it cannot tell how far away each point of the scene was. Gabor's idea in 1948 was to add a known reference wave \(R\) to the object's wave \(O\) and record the interference, \(I=|R+O|^2=|R|^2+|O|^2+R^*O+RO^*\).

Try: The left panel records: drag the object point and change the reference angle. The right panel replays the hologram with the reference, propagating the transmitted field by its angular spectrum; Play sets the waves moving.

The cross terms carry the object's phase, written into the position of the fringes. Develop the plate so that its transmission is proportional to \(I\) and light it again with the reference alone. What comes through is \(IR=(|R|^2+|O|^2)R+|R|^2O+R^2O^*\): the first term is the reference continuing on its way, the second is the object's wave itself, diverging from the original point as if the object were still there (the virtual image), and the third is the conjugate wave, converging to a real image on the other side.

With the reference along the axis, Gabor's arrangement, the three overlap and the real image spoils the virtual one. Leith and Upatnieks in 1962 tilted the reference by an angle \(\theta_r\), which writes a carrier of spatial frequency \(\sin\theta_r/\lambda\) into the fringes and sends the three terms off in different directions, in the paraxial picture along \(\theta_r\) (the undiffracted beam), along the object direction and at about \(2\theta_r\); with a laser this made the first bright three-dimensional holograms.

The hologram of a single point is a set of curved fringes, an off-axis piece of a Fresnel zone plate, and a hologram of a scene is the sum of the zone plates of all its points. The experiment is drawn in units of the wavelength so that the fringes can be seen.""",
 r"""写真は強度を記録して位相を捨てるので、場面の各点がどれだけ遠くにあったかはわかりません。1948 年のガボールの考えは、物体の波 \(O\) に既知の参照波 \(R\) を加えて干渉を記録することでした。\(I=|R+O|^2=|R|^2+|O|^2+R^*O+RO^*\) です。

試す：左の図は記録です。物体の点をドラッグし、参照光の角度を変えてください。右の図は参照光でホログラムを再生し、透過した場をその角スペクトルで伝搬させています。再生すると波が動き出します。

交差項は物体の位相を運び、それは縞の位置に書き込まれます。透過率が \(I\) に比例するように乾板を現像し、参照波だけでもう一度照らします。通り抜けるのは \(IR=(|R|^2+|O|^2)R+|R|^2O+R^2O^*\) です。第 1 項はそのまま進む参照波、第 2 項は物体の波そのもので、物体がまだそこにあるかのように元の点から広がります（虚像）。第 3 項は共役な波で、反対側の実像へ集まります。

参照波が軸に沿っているガボールの配置では三つが重なり、実像が虚像を損ないます。1962 年にリースとウパトニークスは参照波を角 \(\theta_r\) だけ傾け、空間周波数 \(\sin\theta_r/\lambda\) の搬送波を縞に書き込んで、三つの項を別々の方向、近軸の描像では \(\theta_r\)（回折しないビーム）、物体の方向、約 \(2\theta_r\) の方向へ送りました。レーザーと組み合わせて、これが初めての明るい立体ホログラムになりました。

一点のホログラムは曲がった縞の集まりで、フレネルゾーンプレートの軸から外れた一部です。場面のホログラムは、そのすべての点のゾーンプレートの和です。実験は縞が見えるように波長を単位として描いています。""",
 [('Recorded intensity','記録される強度',r"\begin{aligned}I&=|R+O|^2\\&=|R|^2+|O|^2+R^*O+RO^*\end{aligned}"),
  ('Developed plate','現像した乾板',r"t\propto I"),
  ('Replayed wave','再生される波',r"\begin{aligned}tR={}&(|R|^2+|O|^2)R\\&{}+|R|^2\,O+R^2\,O^*\end{aligned}"),
  ('Fringe spacing','縞の間隔',r"\Lambda=\frac{\lambda}{|\sin\theta_r-\sin\theta_o|}")],
 r"With a helium-neon reference at \(\theta_r=30^\circ\) and the object near the axis, the carrier fringes are \(\lambda/\sin30^\circ=1.27\ \mu\)m apart, about 790 per millimeter, which is why holographic plates need emulsions resolving several thousand lines per millimeter and exposures that hold still to a fraction of a wavelength. In the figure, \(\theta_r=20^\circ\) gives fringes \(\lambda/\sin20^\circ=2.9\lambda\) apart near the axis.",
 r"ヘリウムネオンの参照光を \(\theta_r=30^\circ\) で当て、物体が軸の近くにあると、搬送波の縞の間隔は \(\lambda/\sin30^\circ=1.27\ \mu\)m、1 ミリメートルあたり約 790 本です。ホログラム乾板に 1 ミリメートルあたり数千本を解像する乳剤と、波長の何分の一かまで静止した露光が必要なのはそのためです。図では \(\theta_r=20^\circ\) で、軸の近くの縞の間隔は \(\lambda/\sin20^\circ=2.9\lambda\) です。",
 r"The geometry is two-dimensional (a line hologram and cylindrical waves) and scaled to tens of wavelengths so that individual fringes and wavefronts can be drawn; a real hologram is the same at about \(10^4\) times the scale. The plate is taken as a linear recording, \(t\propto I\). The ring marks where the conjugate wave alone is brightest, computed numerically; the paraxial estimate \((z_0,\ y_0+2z_0\sin\theta_r)\) holds only at small angles, and at larger ones the real image is aberrated and displaced.",
 r"幾何は 2 次元（線状のホログラムと円筒波）で、一つ一つの縞と波面が描けるように数十波長の大きさに縮めています。実際のホログラムはこれを約 \(10^4\) 倍にしたものです。乾板は線形な記録 \(t\propto I\) とみなしています。輪は共役な波だけで最も明るくなるところを数値的に求めたものです。近軸の見積もり \((z_0,\ y_0+2z_0\sin\theta_r)\) は角度が小さいときにしか成り立たず、角度が大きいと実像は収差をもってずれます。",
 'Why does an off-axis reference separate the virtual image from the real image?','軸外しの参照光で虚像と実像が分かれるのはなぜですか？',
 r"The reference writes a carrier \(e^{\pm i k\sin\theta_r x}\) into the cross terms: on replay, \(|R|^2O\) carries no extra tilt while \(R^2O^*\) carries twice the reference tilt, so the two waves leave in different directions and no longer overlap with each other or with the undiffracted beam.",
 r"参照光は交差項に搬送波 \(e^{\pm i k\sin\theta_r x}\) を書き込みます。再生のとき \(|R|^2O\) には余分な傾きがなく、\(R^2O^*\) には参照光の 2 倍の傾きがつくので、二つの波は別々の方向へ出ていき、互いにも、回折しないビームとも重なりません。",
 [p('th',r'Reference angle \(\theta_r\) (°)',r'参照光の角度 \(\theta_r\)（°）',0,30,1,20),p('z0',r'Object distance \(z_0\) (\(\lambda\))',r'物体の距離 \(z_0\)（\(\lambda\)）',10,40,1,25),p('y0',r'Object height \(y_0\) (\(\lambda\))',r'物体の高さ \(y_0\)（\(\lambda\)）',-12,12,1,-4)])])
