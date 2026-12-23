# Addition by hand: galaxies and dark matter (exec'd by build.py). Lab 1 is 3D.
add_expansion('galaxies-dark-matter','Galaxies and dark matter: rotation curves and lensing','銀河と暗黒物質：回転曲線と重力レンズ',r"""Most of the mass in the universe gives off no light, and we know it is there only because gravity counts everything. Stars far out in spiral galaxies orbit as fast as those near the middle, which Newton’s laws allow only if the galaxy sits inside a much larger halo of unseen matter.

Galaxies in clusters move so fast that the visible members could not hold them together, as Zwicky saw in the Coma cluster in 1933. And mass bends light, so the images of background galaxies, stretched into arcs and doubled by a foreground lens, weigh that lens directly, whatever it is made of. These three lines of evidence measure the same dark matter with different physics: orbital dynamics, the virial theorem and general relativity.

The experiments build the rotation curve of a disk galaxy from its stars and a dark halo and let the disk wind up under differential rotation, release a cluster of galaxies and watch it collapse and settle until its velocity spread reveals its mass, and trace light through point-mass and isothermal lenses to make Einstein rings, multiple images and the light curve of a microlensing event.""",r"""宇宙の質量の大部分は光を出さず、それがあると分かるのは、重力がすべてを数に入れるからにすぎません。渦巻銀河の外側の星は中心近くの星と同じくらい速く公転していて、ニュートンの法則がそれを許すのは、銀河がはるかに大きな、見えない物質のハローの中にある場合だけです。

銀河団の銀河はとても速く動いていて、見えるメンバーだけではつなぎとめられません。1933 年にツビッキーがかみのけ座銀河団で見たとおりです。そして質量は光を曲げるので、手前のレンズによって弧に引き伸ばされたり二重になったりした背景の銀河の像は、レンズが何でできていようと、その質量を直接量ります。この三つの証拠は、軌道の力学、ビリアル定理、一般相対論という異なる物理で、同じ暗黒物質を測っています。

ここでの実験では、星と暗黒物質のハローから円盤銀河の回転曲線を組み立てて差動回転で円盤が巻き込まれるようすを見せ、銀河団を放して崩壊し落ち着くまでを追ってその速度の広がりから質量を求め、点質量と等温球のレンズに光を通して、アインシュタインリング、多重像、マイクロレンズ現象の光度曲線を作ります。""",'physics',r'Newtonian gravitation and circular orbits, the virial theorem, light deflection in general relativity',r'ニュートンの重力と円軌道、ビリアル定理、一般相対論での光の曲がり','Y. Sofue and V. Rubin · Rotation curves of spiral galaxies, Annual Review of Astronomy and Astrophysics 39, 137 (2001)','https://arxiv.org/abs/astro-ph/0010594',[
L('gd-rotation','1. Rotation curves: the flat curve and the dark halo','1. 回転曲線：平らな曲線と暗黒物質のハロー',
 r"""A star on a circular orbit of radius \(r\) needs a centripetal pull \(v^2/r\), and gravity supplies \(GM(<r)/r^2\) where the mass inside the orbit sets it, so measuring \(v\) at each radius weighs the galaxy shell by shell: \(M(<r)=v^2r/G\). The light of a spiral galaxy falls off exponentially with radius, with a scale length \(R_d\) of a few kiloparsecs.

Try: Drag the gold ring to probe a radius, and switch off the halo to see the Keplerian decline that is not observed.

If the stars and gas were all the mass, the disk’s rotation speed would rise to a peak at \(2.15R_d\) and then fall toward the Keplerian \(v\propto r^{-1/2}\), as the planets slow with distance from the Sun. In the 1970s Vera Rubin and Kent Ford measured optical spectra of the gas across spiral galaxies, and radio astronomers followed the 21 cm line of neutral hydrogen far beyond the visible disk. The curves did not fall. They stayed flat to the last measured point, so \(M(<r)\) keeps growing in proportion to \(r\) where there is almost no light.

A halo of dark matter with density falling as \(r^{-2}\) at large radius, an isothermal sphere, gives exactly such a flat curve, and a core of radius \(r_c\) keeps its central density finite. The speeds add in quadrature because the masses add. In the scene each star moves at the speed of the curve for its radius. The gold stars began on one straight spoke; because the angular speed \(v/r\) falls outward, the spoke winds into a trailing arc within a few hundred million years.""",
 r"""半径 \(r\) の円軌道を回る星には向心的な引力 \(v^2/r\) が必要で、重力は軌道の内側の質量によって \(GM(<r)/r^2\) を与えます。したがって各半径で \(v\) を測れば、銀河を殻ごとに量れます。\(M(<r)=v^2r/G\) です。渦巻銀河の光は半径とともに指数関数的に弱まり、その長さの尺度 \(R_d\) は数キロパーセクです。

試す：金色の輪をドラッグして半径を調べ、ハローを消して、観測されないケプラー的な減少を見てください。

星とガスがすべての質量なら、円盤の回転速度は \(2.15R_d\) で最大になり、その後は、惑星の速さが太陽から離れるほど遅くなるのと同じく、ケプラー的な \(v\propto r^{-1/2}\) に向かって落ちるはずです。1970 年代、ヴェラ・ルービンとケント・フォードは渦巻銀河のあちこちでガスの可視光スペクトルを測り、電波天文学者は中性水素の 21 cm 線を、見える円盤のはるか外まで追いました。曲線は落ちませんでした。最後に測った点まで平らなままで、光がほとんどないところでも \(M(<r)\) は \(r\) に比例して増え続けるのです。

大きな半径で密度が \(r^{-2}\) で減る暗黒物質のハロー、つまり等温球は、まさにそのような平らな曲線を与えます。半径 \(r_c\) のコアがあれば、中心密度は有限にとどまります。質量が足し合わされるので、速さは 2 乗して足し合わされます。シーンでは、各星がその半径での曲線の速さで動きます。金色の星は一本のまっすぐな線の上から出発しました。角速度 \(v/r\) は外側ほど小さいので、その線は数億年のうちに後ろに引きずられた弧に巻き込まれます。""",
 [('Total rotation speed','全体の回転速度',r"v^2(r)=v_{\rm disk}^2+v_{\rm halo}^2"),
  ('Disk','円盤',r"\begin{aligned}v_{\rm disk}^2&=\frac{2GM_d}{R_d}\,y^2\bigl[I_0(y)K_0(y)-I_1(y)K_1(y)\bigr]\\[4pt]\ y&=\frac{r}{2R_d}\end{aligned}"),
  ('Dark halo','暗黒物質のハロー',r"v_{\rm halo}^2=v_\infty^2\Bigl[1-\frac{r_c}{r}\arctan\frac{r}{r_c}\Bigr]"),
  ('Mass inside the orbit','軌道の内側の質量',r"M(<r)=\frac{v^2r}{G}")],
 r'Take a disk of \(5\times10^{10}\,M_\odot\) with \(R_d=3\) kpc and a halo with \(v_\infty=180\) km/s and \(r_c=4\) kpc. At \(r=15\) kpc the disk alone gives 131 km/s and the halo 145 km/s, so \(v=\sqrt{131^2+145^2}=196\) km/s. The mass inside is \(v^2r/G=196^2\times15/4.30\times10^{-6}\), that is \(1.33\times10^{11}\,M_\odot\), while the disk holds only \(4.8\times10^{10}\,M_\odot\) there: 64 percent of the mass is dark. One orbit at this radius takes \(2\pi r/v=471\) million years.',
 r'質量 \(5\times10^{10}\,M_\odot\)、\(R_d=3\) kpc の円盤と、\(v_\infty=180\) km/s、\(r_c=4\) kpc のハローを考えます。\(r=15\) kpc では円盤だけで 131 km/s、ハローが 145 km/s を与えるので、\(v=\sqrt{131^2+145^2}=196\) km/s です。内側の質量は \(v^2r/G=196^2\times15/4.30\times10^{-6}\)、つまり \(1.33\times10^{11}\,M_\odot\) ですが、そこまでに円盤がもつのは \(4.8\times10^{10}\,M_\odot\) だけです。質量の 64 パーセントは暗黒物質です。この半径を 1 周するには \(2\pi r/v=471\) 百万年かかります。',
 r'The disk is an infinitely thin exponential disk with no bulge and no gas layer of its own, and \(M(<r)=v^2r/G\) treats the mass as spherical, which overstates the dark fraction slightly in the inner disk. Real halos fitted to data are often closer to the Navarro-Frenk-White profile, with density rising as \(r^{-1}\) toward the center. The disk thickness in the scene is exaggerated, and the stars do not include spiral arms.',
 r'円盤は無限に薄い指数関数円盤とし、バルジや独立したガスの層は入れていません。\(M(<r)=v^2r/G\) は質量を球対称とみなすので、円盤の内側では暗黒物質の割合を少し大きく見積もります。データに合わせた実際のハローは、中心に向かって密度が \(r^{-1}\) で増えるナヴァロ・フレンク・ホワイトの分布に近いことが多いです。シーンの円盤の厚みは誇張しており、星には渦巻腕を入れていません。',
 r'Why does a flat rotation curve imply that the enclosed mass grows in proportion to \(r\)?',r'平らな回転曲線が、内側の質量が \(r\) に比例して増えることを意味するのはなぜですか？',
 r'Because \(M(<r)=v^2r/G\): with \(v\) constant the mass is proportional to \(r\), and a density falling as \(r^{-2}\) supplies exactly that.',
 r'\(M(<r)=v^2r/G\) なので、\(v\) が一定なら質量は \(r\) に比例し、\(r^{-2}\) で減る密度がちょうどそれを与えるからです。',
 [p('md',r'Disk mass \(M_d\) (\(10^{10}\,M_\odot\))',r'円盤の質量 \(M_d\)（\(10^{10}\,M_\odot\)）',1,15,0.5,5),p('rd',r'Disk scale length \(R_d\) (kpc)',r'円盤の長さの尺度 \(R_d\)（kpc）',1,6,0.1,3),p('vh',r'Halo speed \(v_\infty\) (km/s)',r'ハローの速さ \(v_\infty\)（km/s）',0,300,5,180),p('rc',r'Halo core radius \(r_c\) (kpc)',r'ハローのコア半径 \(r_c\)（kpc）',0.5,15,0.5,4),p('r',r'Radius \(r\) (kpc)',r'半径 \(r\)（kpc）',1,40,0.5,15)]),
L('gd-virial','2. The virial theorem: weighing a cluster of galaxies','2. ビリアル定理：銀河団の質量を量る',
 r"""A cluster of galaxies is a swarm of hundreds of galaxies bound by their mutual gravity, and it can be weighed without knowing a single orbit. For any bound system whose size stays steady, the time average of the kinetic energy \(K\) and the potential energy \(W\) obey the virial theorem \(2K+W=0\).

Try: Drag the gold point along the time axis or press Play.

It follows from Newton’s laws: the moment of inertia \(I=\sum m r^2\) has \(\tfrac12\ddot I=2K+W\), and a quantity that neither grows nor shrinks has a vanishing average second derivative. An observer measures only the spread of velocities along the line of sight, \(\sigma\), from redshifts, and the projected positions on the sky. For random orbits \(K=\tfrac32M\sigma^2\), and \(W=-GM^2/2R_H\) where \(R_H\) is the harmonic mean separation; projecting the separations onto the sky shrinks them on average by \(2/\pi\). Putting these together gives the projected virial mass \(M_{\rm VT}=3\pi\sigma^2R_H/G\).

In 1933 Fritz Zwicky applied the argument to the Coma cluster and found that its galaxies move far too fast to be held by the mass of their stars: the cluster must contain hundreds of times more matter than shines.

Here 64 equal galaxies start in a sphere with a chosen virial ratio \(Q_0=2K/|W|\) and are followed with Newton’s law. A cold start collapses, overshoots, rings and relaxes; the ratio settles near 1, and the mass inferred from a single snapshot of velocities and positions settles near the true mass.""",
 r"""銀河団は、互いの重力で束縛された数百個の銀河の群れで、一つの軌道も知らずにその質量を量ることができます。大きさが一定に保たれる束縛系では、運動エネルギー \(K\) と位置エネルギー \(W\) の時間平均がビリアル定理 \(2K+W=0\) を満たします。

試す：金色の点を時間軸に沿ってドラッグするか、Play を押してください。

これはニュートンの法則から出てきます。慣性モーメント \(I=\sum m r^2\) は \(\tfrac12\ddot I=2K+W\) を満たし、増えも減りもしない量の 2 階微分の平均は 0 になるからです。観測者が測れるのは、赤方偏移から得られる視線方向の速度の広がり \(\sigma\) と、天球に投影された位置だけです。軌道が乱雑なら \(K=\tfrac32M\sigma^2\) で、\(R_H\) を調和平均の間隔とすると \(W=-GM^2/2R_H\) です。間隔を天球に投影すると、平均して \(2/\pi\) 倍に縮みます。これらを組み合わせると、投影したビリアル質量 \(M_{\rm VT}=3\pi\sigma^2R_H/G\) が得られます。

1933 年、フリッツ・ツビッキーはこの議論をかみのけ座銀河団に当てはめ、銀河が星の質量ではとうていつなぎとめられないほど速く動いていることを見いだしました。銀河団には、輝いている物質の数百倍の物質があるはずなのです。

ここでは 64 個の同じ銀河を、選んだビリアル比 \(Q_0=2K/|W|\) で球の中から出発させ、ニュートンの法則で追います。冷たい状態から始めると、崩壊し、行き過ぎ、振動してから緩和します。比は 1 の近くに落ち着き、速度と位置の一枚のスナップショットから推定した質量も、本当の質量の近くに落ち着きます。""",
 [('Moment of inertia','慣性モーメント',r"\tfrac12\ddot I=2K+W"),
  ('Virial theorem','ビリアル定理',r"\langle2K+W\rangle=0"),
  ('Kinetic energy','運動エネルギー',r"K=\tfrac32M\sigma^2"),
  ('Potential energy','位置エネルギー',r"W=-\frac{GM^2}{2R_H}"),
  ('Projected virial mass','投影したビリアル質量',r"M_{\rm VT}=\frac{3\pi\sigma^2R_H}{G}")],
 r'The Coma cluster has a line-of-sight velocity dispersion of about \(\sigma=1000\) km/s, and take a projected harmonic radius of \(R_H=1\) Mpc. In units of kpc and km/s, \(\sigma^2R_H=10^9\) and \(G=4.30\times10^{-6}\), so \(M_{\rm VT}=3\pi\times10^9/4.30\times10^{-6}\), which is \(2.2\times10^{15}\,M_\odot\). The stars in all its galaxies account for only a few percent of that, and the hot gas seen in X-rays for about 15 percent; the rest is dark matter. A galaxy crosses the cluster in \(R_H/\sigma\approx1\) billion years, so the cluster has had time to relax.',
 r'かみのけ座銀河団の視線方向の速度分散はおよそ \(\sigma=1000\) km/s で、投影した調和半径を \(R_H=1\) Mpc とします。kpc と km/s を単位にすると \(\sigma^2R_H=10^9\)、\(G=4.30\times10^{-6}\) なので、\(M_{\rm VT}=3\pi\times10^9/4.30\times10^{-6}\)、つまり \(2.2\times10^{15}\,M_\odot\) です。すべての銀河の星はその数パーセントにすぎず、X 線で見える高温ガスが約 15 パーセントで、残りは暗黒物質です。銀河が銀河団を横切るのに \(R_H/\sigma\approx10\) 億年かかるので、銀河団には緩和する時間がありました。',
 r'The simulation uses \(G=M=1\) with an initial radius of 1, equal masses and a softened potential \(1/\sqrt{r^2+\epsilon^2}\) with \(\epsilon=0.05\), which keeps close encounters gentle and leaves the relaxed ratio a few percent below 1. Real clusters are not isolated: they keep accreting galaxies and groups, and their galaxies sit inside a smooth dark halo rather than carrying all the mass themselves.',
 r'シミュレーションは \(G=M=1\)、はじめの半径 1、等しい質量とし、ポテンシャルを \(\epsilon=0.05\) の \(1/\sqrt{r^2+\epsilon^2}\) でなまらせています。これで近接遭遇がおだやかになり、緩和後の比は 1 より数パーセント小さくなります。実際の銀河団は孤立しておらず、銀河や銀河群を取り込み続け、銀河は自分ですべての質量を担うのではなく、なめらかな暗黒物質のハローの中にあります。',
 r'For a steady bound system, the total energy is \(E=K+W\). What is \(E\) in terms of \(K\)?',r'定常な束縛系の全エネルギーは \(E=K+W\) です。\(E\) を \(K\) で表すとどうなりますか？',
 r'\(E=-K\): the virial theorem gives \(W=-2K\), so \(E=K-2K=-K\). Losing energy therefore makes a bound system hotter.',
 r'\(E=-K\) です。ビリアル定理から \(W=-2K\) なので \(E=K-2K=-K\) です。したがって、エネルギーを失うと束縛系はかえって熱くなります。',
 [p('q0',r'Initial virial ratio \(Q_0=2K/|W|\)',r'はじめのビリアル比 \(Q_0=2K/|W|\)',0,1.8,0.05,0.3),p('seed','Random start','乱数の初期配置',1,6,1,1),p('ts',r'Snapshot time \(t\)',r'スナップショットの時刻 \(t\)',0,16,0.1,16)]),
L('gd-lensing','3. Gravitational lensing: Einstein rings and multiple images','3. 重力レンズ：アインシュタインリングと多重像',
 r"""Light passing a mass \(M\) at impact parameter \(b\) is bent by \(4GM/c^2b\), twice the Newtonian value. Put a lens at distance \(D_l\) and a source at \(D_s\), and a ray that reaches us from angle \(\theta\) came from a source at angle \(\beta\), where the lens equation \(\beta=\theta-\alpha(\theta)\) subtracts the bending scaled by \(D_{ls}/D_s\). Every point of the sky is mapped back to the source plane, and a small source can appear at several places at once.

Try: Drag the source across the lens.

For a point mass the scaled deflection is \(\theta_E^2/\theta\), with the Einstein radius \(\theta_E=\sqrt{4GMD_{ls}/c^2D_lD_s}\). A source exactly behind the lens is seen as a ring of that radius; a source a little off axis appears as two images on opposite sides, one outside the ring and brighter, one inside and fainter, both stretched along the ring into arcs. Lensing conserves surface brightness, so stretching an image magnifies its flux.

For a galaxy whose mass follows the isothermal sphere of a flat rotation curve, the deflection has the same size \(\theta_E\) at every radius, and two images form only while the source lies within \(\theta_E\) of the axis. Because the Einstein radius depends only on the mass inside it, \(M(<\theta_E)=\theta_E^2c^2D_lD_s/4GD_{ls}\), a measured ring weighs the lens, dark matter and all.

When the lens is a star in our own Galaxy, \(\theta_E\) is under a milliarcsecond, the images cannot be separated, and all we see is the source brightening and fading as it passes: microlensing, used to search for dark compact objects and to find planets.""",
 r"""質量 \(M\) のそばを衝突パラメータ \(b\) で通る光は \(4GM/c^2b\) だけ曲げられます。ニュートン力学の値の 2 倍です。距離 \(D_l\) にレンズ、\(D_s\) に光源を置くと、角度 \(\theta\) から届く光線は角度 \(\beta\) にある光源から来たもので、レンズ方程式 \(\beta=\theta-\alpha(\theta)\) は \(D_{ls}/D_s\) をかけた曲がりを差し引きます。空のどの点も光源面に写し戻され、小さな光源が一度に何か所にも見えることがあります。

試す：光源をレンズの前でドラッグしてください。

点質量では、かけ合わせた曲がりは \(\theta_E^2/\theta\) で、アインシュタイン半径は \(\theta_E=\sqrt{4GMD_{ls}/c^2D_lD_s}\) です。レンズの真後ろにある光源はその半径のリングとして見えます。少し軸から外れた光源は反対側に二つの像として現れ、一つはリングの外で明るく、一つは内側で暗く、どちらもリングに沿って弧に引き伸ばされます。重力レンズは表面輝度を保存するので、像を引き伸ばすと光束が増えます。

平らな回転曲線を与える等温球の質量分布をもつ銀河では、曲がりはどの半径でも同じ大きさ \(\theta_E\) で、光源が軸から \(\theta_E\) 以内にあるときだけ二つの像ができます。アインシュタイン半径はその内側の質量だけで決まり \(M(<\theta_E)=\theta_E^2c^2D_lD_s/4GD_{ls}\) なので、測ったリングは、暗黒物質も含めてレンズの質量を量ります。

レンズが銀河系の中の星なら \(\theta_E\) は 1 ミリ秒角に満たず、像を分けることはできず、見えるのは光源が通り過ぎるときに明るくなって暗くなることだけです。これがマイクロレンズで、暗いコンパクト天体の探索や惑星の発見に使われています。""",
 [('Lens equation','レンズ方程式',r"\beta=\theta-\alpha(\theta)"),
  ('Deflection by the two lenses','2 種類のレンズの曲がり',r"\begin{aligned}\alpha_{\rm point}&=\frac{\theta_E^2}{\theta}\\[4pt]\alpha_{\rm SIS}&=\theta_E\,\frac{\theta}{|\theta|}\end{aligned}"),
  ('Einstein radius','アインシュタイン半径',r"\theta_E=\sqrt{\frac{4GM}{c^2}\frac{D_{ls}}{D_lD_s}}"),
  ('Two images','2 つの像',r"\theta_\pm=\tfrac12\Bigl(\beta\pm\sqrt{\beta^2+4\theta_E^2}\Bigr)"),
  ('Magnification','増光率',r"\begin{aligned}A&=\frac{u^2+2}{u\sqrt{u^2+4}}\\[4pt]\ u&=\frac{\beta}{\theta_E}\end{aligned}")],
 r'A galaxy with \(3\times10^{11}\,M_\odot\) inside its Einstein ring, at \(D_l=1\) Gpc in front of a source at \(D_s=2\) Gpc with \(D_{ls}=1\) Gpc, has \(4GM/c^2=0.0574\) pc and \(\theta_E=\sqrt{0.0574\times10^9/(2\times10^{18})}\) rad, that is \(5.36\times10^{-6}\) rad or 1.1 arcseconds. A point source at \(\beta=0.5\,\theta_E\) has images at \(\theta_\pm=\tfrac12(0.5\pm\sqrt{4.25})\), that is \(+1.28\) and \(-0.78\,\theta_E\), magnified 1.59 and 0.59 times, for a total of \(A=2.18\).',
 r'アインシュタインリングの内側に \(3\times10^{11}\,M_\odot\) をもつ銀河が \(D_l=1\) Gpc にあり、\(D_s=2\) Gpc の光源の手前にあって \(D_{ls}=1\) Gpc とすると、\(4GM/c^2=0.0574\) pc で、\(\theta_E=\sqrt{0.0574\times10^9/(2\times10^{18})}\) rad、つまり \(5.36\times10^{-6}\) rad、1.1 秒角です。\(\beta=0.5\,\theta_E\) にある点光源の像は \(\theta_\pm=\tfrac12(0.5\pm\sqrt{4.25})\)、つまり \(+1.28\) と \(-0.78\,\theta_E\) にあり、1.59 倍と 0.59 倍に増光され、合計で \(A=2.18\) です。',
 r'Distances are angular-diameter distances chosen for illustration; in an expanding universe \(D_{ls}\) is not \(D_s-D_l\). The lens is thin and circularly symmetric, so the four-image configurations and the caustic structure of elliptical lenses do not appear, and the light curve is for a point source; a source as large as \(\theta_E\) caps the peak.',
 r'距離は説明のために選んだ角径距離で、膨張する宇宙では \(D_{ls}\) は \(D_s-D_l\) になりません。レンズは薄く円対称なので、楕円のレンズの四つの像の配置や火線の構造は現れません。光度曲線は点光源のもので、\(\theta_E\) ほどの大きさの光源ではピークが頭打ちになります。',
 r'Why does an Einstein ring measure the lens mass regardless of what the mass is made of?',r'アインシュタインリングが、質量が何でできているかによらずレンズの質量を測るのはなぜですか？',
 r'The deflection depends only on the gravitating mass inside the light path, so \(\theta_E\) fixes \(M(<\theta_E)\) through the distances alone, whether that mass shines or is dark.',
 r'曲がりは光の通り道の内側にある重力を及ぼす質量だけで決まるので、その質量が輝いていても暗くても、\(\theta_E\) は距離だけを通じて \(M(<\theta_E)\) を決めます。',
 [c('model','Lens','レンズ',0,1,1,0,[['point mass','点質量'],['isothermal sphere','等温球']]),c('scale','Lens and distances','レンズと距離',0,2,1,1,[['star in the Galaxy','銀河系内の星'],['galaxy','銀河'],['galaxy cluster','銀河団']]),p('bx',r'Source \(\beta_x/\theta_E\)',r'光源 \(\beta_x/\theta_E\)',-2.4,2.4,0.01,0.45),p('by',r'Source \(\beta_y/\theta_E\)',r'光源 \(\beta_y/\theta_E\)',-2.4,2.4,0.01,0.2),p('size',r'Source radius \(/\theta_E\)',r'光源の半径 \(/\theta_E\)',0.02,0.4,0.01,0.08)])])
