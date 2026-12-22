# Addition by hand: polarization and coherence, Jones calculus and interferometers (exec'd by build.py). Labs 1 and 2 are 3D.
add_expansion('polarization-coherence','Polarization and coherence: Jones calculus and interferometers','偏光とコヒーレンス：ジョーンズ計算と干渉計',r"""Light is a transverse wave, so at every point its electric field has a direction as well as a size, and that direction can stay fixed, turn in a circle or trace an ellipse. All of this is carried by two complex numbers, the amplitudes and phases of the field along two perpendicular axes, and every polarizer, wave plate and crystal acts on them as a two-by-two matrix: the Jones calculus. Crystals such as calcite go further, sending the two polarizations along different paths, which is why a calcite rhomb shows everything beneath it twice.

A second property decides whether two beams can interfere at all: their coherence. Light with a spread of wavelengths keeps a steady phase relation with a delayed copy of itself only over a limited path difference, the coherence length, and an interferometer measures exactly that.

These experiments turn polarizers and wave plates on an optical bench, split a beam in a calcite block, and scan the mirror of a Michelson interferometer to watch fringes fade.""",r"""光は横波なので、各点での電場には大きさだけでなく向きがあり、その向きは一定のままのことも、円を描いて回ることも、楕円をなぞることもあります。これらはすべて 2 つの複素数、つまり互いに垂直な 2 つの軸に沿った電場の振幅と位相で表され、偏光子、波長板、結晶はそれに 2 行 2 列の行列として作用します。これがジョーンズ計算です。方解石のような結晶はさらに、2 つの偏光を別々の道筋へ送ります。方解石の菱面体を通すと下のものが二重に見えるのはそのためです。

2 つのビームがそもそも干渉できるかどうかは、もう一つの性質、コヒーレンスで決まります。波長に広がりのある光は、遅らせた自分自身のコピーと、限られた光路差の範囲でしか一定の位相関係を保てません。その範囲がコヒーレンス長で、干渉計はまさにそれを測ります。

ここでの実験では、光学台の上で偏光子と波長板を回し、方解石のブロックでビームを分け、マイケルソン干渉計の鏡を走査して縞が薄れていく様子を見ます。""",'physics','Electromagnetic waves, complex numbers and phasors, 2 by 2 matrices, the Fourier transform','電磁波、複素数とフェーザー、2 行 2 列の行列、フーリエ変換','G. Barbastathis, C. Sheppard and S. B. Oh · 2.71 Optics (MIT OpenCourseWare, Spring 2009)','https://ocw.mit.edu/courses/2-71-optics-spring-2009/',[
L('jones-waveplate','1. Jones calculus: wave plates acting on the polarization ellipse','1. ジョーンズ計算：偏光の楕円に作用する波長板',
 r"""For a beam traveling along \(z\), write the field as \(\mathbf E=\mathrm{Re}\bigl[(E_x,E_y)\,e^{i(kz-\omega t)}\bigr]\). The pair \((E_x,E_y)\) is the Jones vector: a linear polarizer at angle \(\theta\) passes \((\cos\theta,\sin\theta)\), and when \(E_y\) lags or leads \(E_x\) the tip of the field traces an ellipse instead of a line.

Try: Turn the polarizer and the plate by their knobs and watch the field along the beam and the ellipse on the card.

A wave plate is a slice of birefringent crystal with two special axes: light polarized along the fast axis travels a little faster than light along the slow axis, so after the plate the slow component has fallen behind by the retardance \(\Gamma=2\pi\,\Delta n\,d/\lambda\). In the plate's own axes its Jones matrix is \(\mathrm{diag}(1,e^{i\Gamma})\); turned to angle \(\varphi\) it is that matrix between two rotations.

A quarter-wave plate (\(\Gamma=\pi/2\)) turns linear light at \(45^\circ\) to its axes into circular light, and in general makes an ellipse with its major axis along whichever plate axis is nearer to the incoming polarization; a half-wave plate (\(\Gamma=\pi\)) keeps light linear but reflects its direction in the fast axis. The Stokes parameters \(S_1,S_2,S_3\) sum the same information into three real numbers that can be measured with a polarizer and a quarter-wave plate, and \(S_3\) gives the sense of rotation.""",
 r"""\(z\) 方向に進むビームの電場を \(\mathbf E=\mathrm{Re}\bigl[(E_x,E_y)\,e^{i(kz-\omega t)}\bigr]\) と書きます。組 \((E_x,E_y)\) がジョーンズベクトルです。角度 \(\theta\) の直線偏光子は \((\cos\theta,\sin\theta)\) を通し、\(E_y\) が \(E_x\) より遅れたり進んだりすると、電場の先端は直線ではなく楕円を描きます。

試す：つまみで偏光子と波長板を回し、ビームに沿った電場とカード上の楕円を観察してください。

波長板は複屈折をもつ結晶の薄板で、2 つの特別な軸をもちます。進相軸に沿って偏光した光は、遅相軸に沿った光よりわずかに速く進むので、波長板を通ると遅相軸の成分は位相差 \(\Gamma=2\pi\,\Delta n\,d/\lambda\) だけ遅れます。波長板自身の軸ではジョーンズ行列は \(\mathrm{diag}(1,e^{i\Gamma})\) で、角度 \(\varphi\) だけ回すと、その行列を 2 つの回転ではさんだものになります。

4 分の 1 波長板（\(\Gamma=\pi/2\)）は、軸に対して \(45^\circ\) の直線偏光を円偏光に変え、一般には、入射した偏光に近いほうの軸に長軸が沿った楕円を作ります。2 分の 1 波長板（\(\Gamma=\pi\)）は光を直線偏光のまま保ちますが、その向きを進相軸について折り返します。ストークスパラメータ \(S_1,S_2,S_3\) は同じ情報を、偏光子と 4 分の 1 波長板で測れる 3 つの実数にまとめたもので、\(S_3\) は回転の向きを表します。""",
 [('Field after the plate','波長板を通った電場',r"\begin{aligned}\mathbf E_{\rm out}={}&R(\varphi)\begin{pmatrix}1&0\\0&e^{i\Gamma}\end{pmatrix}\\&R(-\varphi)\begin{pmatrix}\cos\theta\\ \sin\theta\end{pmatrix}\end{aligned}"),
  ('Stokes parameters','ストークスパラメータ',r"\begin{aligned}S_1&=|E_x|^2-|E_y|^2\\S_2&=2\,\mathrm{Re}(E_x^*E_y)\\S_3&=2\,\mathrm{Im}(E_x^*E_y)\end{aligned}"),
  ('Shape of the ellipse','楕円の形',r"\begin{aligned}\tan2\psi&=\frac{S_2}{S_1}\\\sin2\chi&=\frac{S_3}{S_0}\end{aligned}")],
 r"Polarizer at \(\theta=30^\circ\), quarter-wave plate with its fast axis at \(\varphi=20^\circ\). The output Jones vector is \((0.925-0.059i,\ 0.337+0.163i)\), with Stokes parameters \((S_1,S_2,S_3)=(0.720,\,0.604,\,0.342)\) and \(S_0=1\). So \(\tan2\psi=0.604/0.720\) gives \(\psi=20^\circ\), along the fast axis, and \(\sin2\chi=0.342\) gives \(\chi=10^\circ\), which is \(\theta-\varphi\): an ellipse with axis ratio \(\tan10^\circ=0.176\), turning anticlockwise as seen looking into the beam. Turning the plate to \(\varphi=30^\circ\) makes it a line again; turning it to \(\varphi=75^\circ\) or \(165^\circ\) makes it circular, with opposite senses.",
 r"偏光子を \(\theta=30^\circ\)、4 分の 1 波長板の進相軸を \(\varphi=20^\circ\) にします。出力のジョーンズベクトルは \((0.925-0.059i,\ 0.337+0.163i)\) で、ストークスパラメータは \((S_1,S_2,S_3)=(0.720,\,0.604,\,0.342)\)、\(S_0=1\) です。\(\tan2\psi=0.604/0.720\) から \(\psi=20^\circ\) となり、長軸は進相軸に沿います。\(\sin2\chi=0.342\) から \(\chi=10^\circ\) で、これは \(\theta-\varphi\) に等しく、軸比 \(\tan10^\circ=0.176\) の楕円が、ビームを正面から見て反時計回りに回ります。波長板を \(\varphi=30^\circ\) に回すと再び直線になり、\(\varphi=75^\circ\) または \(165^\circ\) に回すと、向きが互いに逆の円偏光になります。",
 r"Global phases are dropped, and the plate is treated as ideal: no reflection losses, and a retardance that does not depend on the angle of incidence or, beyond the slider, on wavelength. Which rotation is called right-handed differs between optics and particle physics, so the page states the sense of rotation as seen looking into the beam. The field and the wavelength along the beam are drawn enormously enlarged.",
 r"全体の位相は省き、波長板は理想的なものとして扱っています。反射による損失はなく、位相差は入射角にも、スライダーで変える以外には波長にもよらないとしています。どちらの回転を右回りと呼ぶかは光学と素粒子物理で異なるので、このページでは回転の向きを、ビームを正面から見たときの向きで表しています。ビームに沿った電場と波長は、非常に拡大して描いています。",
 'Why does a half-wave plate leave linear light linear?','2 分の 1 波長板が直線偏光を直線偏光のまま保つのはなぜですか？',
 r"Linear light has its two components in phase or exactly out of phase. A half-wave plate delays the slow component by half a period, which only flips its sign, so the components stay in phase or out of phase and the light stays linear, reflected in the fast axis.",
 r"直線偏光では、2 つの成分が同位相か、ちょうど逆位相です。2 分の 1 波長板は遅相軸の成分を半周期遅らせますが、それはその成分の符号を反転させるだけなので、2 つの成分は同位相か逆位相のままで、光は進相軸について折り返された直線偏光のままです。",
 [p('th',r'Polarizer angle \(\theta\) (°)',r'偏光子の角度 \(\theta\)（°）',0,180,1,30),p('G',r'Retardance \(\Gamma/2\pi\) (waves)',r'位相差 \(\Gamma/2\pi\)（波長）',0,1,0.01,0.25),p('phi',r'Fast-axis angle \(\varphi\) (°)',r'進相軸の角度 \(\varphi\)（°）',0,180,1,20)]),
L('calcite-walkoff','2. Birefringence: a calcite crystal splitting a beam','2. 複屈折：ビームを分ける方解石',
 r"""In calcite the speed of light depends on its polarization and direction. The crystal has one special direction, the optic axis. Light polarized at right angles to the plane containing the axis and the wave normal, the ordinary wave, sees the index \(n_o=1.658\) whatever its direction. Light polarized in that plane, the extraordinary wave, sees an index that runs from \(n_o\) along the axis to \(n_e=1.486\) across it.

Try: Turn the block and the extraordinary spot circles round the ordinary one.

Drawn as a surface of wave vectors, the ordinary index is a sphere and the extraordinary one an ellipsoid of revolution about the axis. Energy does not have to travel along the wave vector: it flows along the normal to that surface, and on an ellipse the normal points along the radius only on the axes.

So a beam entering a calcite face at normal incidence, with its wave fronts still parallel to the face, splits: the ordinary ray goes straight on, the extraordinary ray leans away by the walk-off angle \(\rho\), and two parallel beams come out, polarized at right angles to each other. Their brightnesses share the input according to Malus's law. In a natural cleavage rhomb the beam meets the axis at \(44.6^\circ\), close to the angle of greatest walk-off, which is why the doubled image is so clear.""",
 r"""方解石では、光の速さが偏光と進む向きによって変わります。結晶には光学軸という特別な向きが一つあります。光学軸と波面法線を含む面に垂直に偏光した光、つまり常光は、向きによらず屈折率 \(n_o=1.658\) を感じます。その面内で偏光した光、つまり異常光が感じる屈折率は、軸に沿った向きでの \(n_o\) から、軸に垂直な向きでの \(n_e=1.486\) まで変わります。

試す：ブロックを回すと、異常光のスポットが常光のスポットのまわりを回ります。

波数ベクトルの面として描くと、常光の屈折率は球、異常光の屈折率は軸のまわりの回転楕円体になります。エネルギーは波数ベクトルの向きに進むとは限らず、その面の法線の向きに流れます。楕円の法線が半径の向きと一致するのは軸の上だけです。

そのため、方解石の面に垂直に入射し、波面が面に平行なままのビームは 2 つに分かれます。常光線はまっすぐ進み、異常光線はウォークオフ角 \(\rho\) だけ傾き、互いに直交する偏光をもつ 2 本の平行なビームが出てきます。2 本の明るさは、マリュスの法則に従って入力を分け合います。天然のへき開による菱面体では、ビームは軸と \(44.6^\circ\) で交わり、これはウォークオフが最大になる角度に近いので、二重像がはっきり見えます。""",
 [('Extraordinary index','異常光の屈折率',r"\frac1{n^2(\theta)}=\frac{\cos^2\theta}{n_o^2}+\frac{\sin^2\theta}{n_e^2}"),
  ('Direction of the ray','光線の向き',r"\tan\theta_r=\frac{n_o^2}{n_e^2}\tan\theta"),
  ('Walk-off angle','ウォークオフ角',r"\rho=\theta_r-\theta"),
  ('Separation of the beams','ビームの間隔',r"s=d\tan\rho"),
  ('Greatest walk-off','最大のウォークオフ',r"\tan\rho_{\max}=\frac{n_o^2-n_e^2}{2n_on_e}"),
  ('Extraordinary brightness','異常光の明るさ',r"I_e=\cos^2(\alpha-\beta)")],
 r"At \(\theta=44.6^\circ\) the extraordinary index is \(n=1.5665\) and \(\tan\theta_r=(1.6584/1.4864)^2\tan44.6^\circ=1.2276\), so \(\theta_r=50.8^\circ\) and \(\rho=6.23^\circ\). A block \(20\) mm thick separates the spots by \(20\tan6.23^\circ=2.18\) mm. The largest possible walk-off, \(6.26^\circ\), comes at \(\tan\theta=n_e/n_o\), \(\theta=41.9^\circ\). With the polarizer \(30^\circ\) from the plane of the axis, the e spot carries \(\cos^230^\circ=0.75\) of the light and the o spot \(0.25\).",
 r"\(\theta=44.6^\circ\) では異常光の屈折率は \(n=1.5665\) で、\(\tan\theta_r=(1.6584/1.4864)^2\tan44.6^\circ=1.2276\) から \(\theta_r=50.8^\circ\)、\(\rho=6.23^\circ\) です。厚さ \(20\) mm のブロックでは、スポットの間隔は \(20\tan6.23^\circ=2.18\) mm です。ウォークオフが最大の \(6.26^\circ\) になるのは \(\tan\theta=n_e/n_o\)、つまり \(\theta=41.9^\circ\) のときです。偏光子が軸を含む面から \(30^\circ\) のとき、異常光のスポットには光の \(\cos^230^\circ=0.75\)、常光のスポットには \(0.25\) が入ります。",
 r"Indices are for the sodium line at 589 nm; both change with wavelength, so white light gives slightly colored edges. The beam enters at normal incidence, so there is no refraction at the top face and the two rays leave parallel. The block is a polished slab cut so that its axis makes angle \(\theta\) with the beam, as in a commercial beam displacer; a cleavage rhomb has sloping sides but the same physics. Reflection losses at the faces are left out.",
 r"屈折率は 589 nm のナトリウム線での値です。どちらも波長によって変わるので、白色光では縁がわずかに色づきます。ビームは垂直に入射するので、上面での屈折はなく、2 本の光線は平行に出ていきます。ブロックは、市販のビームディスプレーサーと同じように、軸がビームと角度 \(\theta\) をなすように切って磨いた板です。へき開による菱面体は側面が傾いていますが、物理は同じです。面での反射による損失は省いています。",
 'Why is there no walk-off when light travels along the optic axis?','光が光学軸に沿って進むとき、ウォークオフが起きないのはなぜですか？',
 r"Along the axis both polarizations are perpendicular to it and see the same index \(n_o\); the index ellipse and the circle touch there, and the normal to both is the axis itself, so energy flows along the wave vector.",
 r"軸に沿う向きでは、どちらの偏光も軸に垂直で、同じ屈折率 \(n_o\) を感じます。屈折率の楕円と円はそこで接していて、どちらの法線も軸そのものなので、エネルギーは波数ベクトルの向きに流れます。",
 [p('th',r'Axis angle \(\theta\) (°)',r'軸の角度 \(\theta\)（°）',0,90,0.1,44.6),p('d',r'Thickness \(d\) (mm)',r'厚さ \(d\)（mm）',2,30,1,20),p('rot',r'Block rotation \(\beta\) (°)',r'ブロックの回転 \(\beta\)（°）',0,360,1,30),p('al',r'Polarizer angle \(\alpha\) (°)',r'偏光子の角度 \(\alpha\)（°）',0,180,1,0)]),
L('michelson-coherence','3. Michelson interferometer: fringe visibility and coherence length','3. マイケルソン干渉計：縞の可視度とコヒーレンス長',
 r"""A Michelson interferometer splits a beam in two, sends the halves to two mirrors and recombines them. If one mirror is moved by \(d\), one half travels \(\Delta=2d\) further, and for a single wavelength the brightness at the output goes as \(1+\cos(2\pi\Delta/\lambda)\): a fringe passes for every half wavelength of mirror travel.

Try: Drag the mirror, switch the source, and press Play to scan.

Real sources emit a spread of wavenumbers \(\sigma=1/\lambda\), and each makes its own fringe pattern. At zero path difference they all agree; further out, patterns with slightly different spacings drift out of step and wash each other out. The depth of the fringes, the visibility \(V=(I_{\max}-I_{\min})/(I_{\max}+I_{\min})\), is the modulus of the normalized Fourier transform of the spectrum, the complex degree of coherence \(\gamma(\Delta)\). That is the Wiener–Khinchin theorem, and it is how Fourier-transform spectrometers work.

A spectrum of width \(\Delta\lambda\) keeps fringes over a coherence length \(L_c\approx\lambda^2/\Delta\lambda\): many centimeters for a laser, tens of micrometers behind a narrow filter, a few micrometers for white light, which gives colored fringes only near zero path difference. A sodium lamp's two D lines, 0.6 nm apart, beat: the fringes fade and return every 0.59 mm of path.""",
 r"""マイケルソン干渉計は、ビームを 2 つに分け、それぞれを 2 枚の鏡へ送り、再び重ね合わせます。片方の鏡を \(d\) 動かすと、片方の光は \(\Delta=2d\) だけ長く進み、単一の波長では出力の明るさは \(1+\cos(2\pi\Delta/\lambda)\) のように変わります。鏡が半波長動くごとに、縞が 1 本通り過ぎます。

試す：鏡をドラッグし、光源を切り替え、再生を押して走査してください。

実際の光源は広がりをもつ波数 \(\sigma=1/\lambda\) を出し、そのそれぞれが自分の縞模様を作ります。光路差 0 ではすべてがそろっていますが、そこから離れると、間隔がわずかに違う模様どうしがずれていき、互いに打ち消し合います。縞の深さ、つまり可視度 \(V=(I_{\max}-I_{\min})/(I_{\max}+I_{\min})\) は、スペクトルを規格化したフーリエ変換、つまり複素コヒーレンス度 \(\gamma(\Delta)\) の絶対値です。これがウィーナー・ヒンチンの定理で、フーリエ変換分光器の原理でもあります。

幅 \(\Delta\lambda\) のスペクトルでは、縞はコヒーレンス長 \(L_c\approx\lambda^2/\Delta\lambda\) の範囲に残ります。レーザーでは何センチメートルにもなり、狭いフィルターを通すと数十マイクロメートル、白色光では数マイクロメートルで、色のついた縞は光路差 0 の近くにしか現れません。ナトリウムランプの 2 本の D 線は 0.6 nm 離れていてうなりを生じ、縞は光路差 0.59 mm ごとに薄れてはまた現れます。""",
 [('Output brightness','出力の明るさ',r"I(\Delta)=\bar I\bigl[1+\mathrm{Re}\,\gamma(\Delta)\bigr]"),
  ('Degree of coherence','コヒーレンス度',r"\gamma(\Delta)=\frac{\int S(\sigma)\,e^{2\pi i\sigma\Delta}\,d\sigma}{\int S(\sigma)\,d\sigma}"),
  ('Visibility','可視度',r"V=|\gamma(\Delta)|"),
  ('Coherence length','コヒーレンス長',r"L_c=\frac{1}{\Delta\sigma}\approx\frac{\lambda^2}{\Delta\lambda}"),
  ('Gaussian spectrum','ガウス形のスペクトル',r"V_{\rm Gauss}=\exp\Bigl[-\frac{\pi^2}{4\ln2}\Bigl(\frac{\Delta}{L_c}\Bigr)^2\Bigr]")],
 r"Sodium: the D lines at 589.00 nm and 589.59 nm have wavenumbers differing by \(1.70\times10^{-3}\ \mu\mathrm{m}^{-1}\), so the two fringe patterns fall out of step after \(\Delta=1/(2\times1.70\times10^{-3})=294\ \mu\)m and are back in step at \(589\ \mu\)m, which is \(294\ \mu\)m of mirror travel. Since \(D_2\) is about twice as bright as \(D_1\), the visibility at the minimum is \((2-1)/(2+1)=1/3\). Behind a 10 nm filter at 546 nm, \(L_c=0.546^2/0.010=29.8\ \mu\)m, and the visibility has fallen to 0.5 at \(13.2\ \mu\)m and to 0.20 at \(20\ \mu\)m.",
 r"ナトリウム：589.00 nm と 589.59 nm の D 線は、波数が \(1.70\times10^{-3}\ \mu\mathrm{m}^{-1}\) 違うので、2 組の縞は \(\Delta=1/(2\times1.70\times10^{-3})=294\ \mu\)m で互いにずれ、\(589\ \mu\)m で再びそろいます。これは鏡の移動で \(294\ \mu\)m です。\(D_2\) 線は \(D_1\) 線の約 2 倍明るいので、最小のところでの可視度は \((2-1)/(2+1)=1/3\) です。546 nm で幅 10 nm のフィルターを通すと \(L_c=0.546^2/0.010=29.8\ \mu\)m で、可視度は \(13.2\ \mu\)m で 0.5、\(20\ \mu\)m で 0.20 まで下がります。",
 r"Every line is modeled as a Gaussian in wavenumber, and white light as one broad Gaussian; a real white source has a lumpier spectrum and its fringe packet a less smooth envelope. The mirrors are perfectly aligned and the beam splitter divides the light equally, so at zero path difference the visibility is exactly one. Coherence length is defined here as \(1/\Delta\sigma\) with \(\Delta\sigma\) the full width at half maximum; other books use \(c\) over the frequency width, or other factors of order one.",
 r"どの線も波数についてのガウス関数とし、白色光は幅の広い 1 つのガウス関数としています。実際の白色光源のスペクトルはもっと凸凹で、縞の包絡線も滑らかではありません。鏡は完全に調整され、ビームスプリッターは光を等しく分けるとしているので、光路差 0 での可視度はちょうど 1 です。ここではコヒーレンス長を、半値全幅 \(\Delta\sigma\) を使って \(1/\Delta\sigma\) と定義しています。周波数幅で \(c\) を割ったものや、1 程度の別の係数を使う本もあります。",
 'Why does white light give fringes only near zero path difference?','白色光で縞が光路差 0 の近くにしか見えないのはなぜですか？',
 r"Each wavelength makes fringes with its own spacing. At zero path difference all of them are bright together; a few micrometers away the red, green and blue patterns are already out of step, so they add to a nearly uniform gray. The spectrum's width of about 100 nm gives a coherence length of only a few micrometers.",
 r"それぞれの波長が、自分の間隔で縞を作ります。光路差 0 ではすべてが同時に明るくなりますが、数マイクロメートル離れると、赤、緑、青の模様はすでにずれていて、足し合わせるとほぼ一様な灰色になります。約 100 nm というスペクトルの幅は、わずか数マイクロメートルのコヒーレンス長に相当します。",
 [c('src','Source','光源',0,3,1,1,[['Laser','レーザー'],['Sodium lamp','ナトリウムランプ'],['10 nm filter','10 nm フィルター'],['White light','白色光']]),p('pos','Mirror position (fraction of the scan)','鏡の位置（走査範囲に対する割合）',-1,1,0.001,0.1)])])
