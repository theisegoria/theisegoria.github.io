# Addition by hand: gravitational waves (exec'd by build.py after batch-six.py). All three labs are 3D.
add_expansion('gravitational-waves','Gravitational waves: ripples in the geometry of space','重力波：空間の幾何のさざ波','A gravitational wave is a traveling change in distances: it stretches space along one direction and squeezes it along the perpendicular one, then swaps them, a hundred times a second or more. Two black holes spiraling together radiate such waves, sweeping up in frequency and strength in a characteristic chirp whose rate depends on a single combination of their masses. An L-shaped laser interferometer measures the difference between its two arm lengths to a ten-thousandth of a proton’s width, and how much it sees depends on where in the sky the wave comes from.','重力波は伝わっていく距離の変化です。ある方向に空間を伸ばし、それと直交する方向に縮め、次にそれを入れ替えることを毎秒百回以上くり返します。らせんを描いて近づく二つのブラックホールはこの波を放ち、その周波数と強さは特徴的な「チャープ」として上がっていきます。その上がり方は二つの質量のある一つの組み合わせだけで決まります。L 字型のレーザー干渉計は二本の腕の長さの差を陽子の幅の一万分の一まで測り、どれだけ感じるかは波が空のどこから来るかで変わります。','physics','General relativity, oscillations and Kepler orbits','一般相対性理論、振動、ケプラー軌道','LIGO Scientific Collaboration and Virgo Collaboration · The basic physics of the binary black hole merger GW150914, Annalen der Physik 529, 1600209 (2017)','https://arxiv.org/abs/1608.01940',[
L('gw-polarization','1. A wave that stretches space','1. 空間を伸び縮みさせる波',
 r"""Free masses floating in a ring feel nothing push them, yet the distances between them change as a gravitational wave goes through. The wave is transverse: it acts only in the plane across its direction of travel, and it is traceless: what it adds along one axis it takes away along the perpendicular one.

Try: Mix the polarizations, make them circular, and compare what the two arms of an L-shaped detector record.

There are two independent patterns, plus and cross, the same shape turned through 45°. Five rings are strung along the direction of travel so you can see the deformation move.""",
 r"""輪の形に浮かぶ自由な質点は何にも押されませんが、重力波が通り抜けると質点どうしの距離が変わります。重力波は横波で、進行方向と直交する面の中でだけはたらきます。またトレースがゼロで、一方の軸に沿って加えた分を直交する軸から取り去ります。

試す：偏光を混ぜたり円偏光にしたりして、L 字型検出器の二本の腕が記録するものを比べてください。

独立なパターンはプラスとクロスの二つで、同じ形を 45° 回したものです。進行方向に沿って五つの輪を並べてあるので、変形が進んでいく様子が見えます。""",
 [('Displacement of a mass','質点の変位',r"\delta\xi^i=\tfrac12\,h_{ij}\,\xi^j"),
  ('Wave','波',r"h_{ij}=\begin{pmatrix}h_+&h_\times\\h_\times&-h_+\end{pmatrix}\cos\!\big(\omega(t-z/c)\big)"),
  ('Detector signal','検出器の信号',r"\frac{\Delta L_x-\Delta L_y}{L}=h_+")],
 r'A wave with \(h_+=10^{-21}\) passing straight down through a detector with 4 km arms lengthens one arm by \(\tfrac12 hL=2\times10^{-18}\) m and shortens the other by the same amount, so the difference is \(4\times10^{-18}\) m, about a two-hundredth of the radius of a proton. A pure cross wave along the same axes changes neither arm to first order.',
 r'\(h_+=10^{-21}\) の波が 4 km の腕をもつ検出器を真上から通り抜けると、一方の腕は \(\tfrac12 hL=2\times10^{-18}\) m 伸び、もう一方は同じだけ縮むので、差は \(4\times10^{-18}\) m で、陽子の半径のおよそ二百分の一です。同じ軸に対する純粋なクロス波は、どちらの腕も一次では変えません。',
 r'The strain is exaggerated by about \(10^{20}\) so the ring visibly changes shape; the formula above is the first-order (linear) description, valid because real strains are so small. Distances here are proper distances between free masses in the transverse-traceless gauge; the masses do not move in those coordinates, the metric between them does.',
 r'輪の形の変化が見えるように、ひずみを約 \(10^{20}\) 倍に誇張しています。上の式は一次（線形）の記述で、実際のひずみが非常に小さいので成り立ちます。ここでの距離は、横波・トレースゼロのゲージでの自由質点の間の固有距離です。その座標では質点は動かず、質点の間の計量が変わります。',
 'Why can a single L-shaped detector miss a wave completely?','L 字型の検出器一台が波をまったく捉えられないことがあるのはなぜですか？',
 r'Because it measures only the difference of its two arm lengths. A cross-polarized wave aligned with the arms stretches and squeezes along the diagonals, which changes both arms equally to first order, so the difference is zero.',
 r'検出器は二本の腕の長さの差だけを測るからです。腕に揃ったクロス偏光の波は対角線方向に伸び縮みさせるので、一次では二本の腕を同じだけ変え、差はゼロになります。',
 [c('pol','Polarisation','偏光',0,1,1,0,[['Linear','直線'],['Circular','円']]),p('psi','Linear polarization angle ψ (°): 0 = plus, 45 = cross','直線偏光の角 ψ（°）：0 = プラス、45 = クロス',0,90,5,0),p('h','Visual strain (exaggerated)','表示上のひずみ（誇張）',0.05,0.6,0.05,0.3)]),
L('gw-chirp','2. The chirp of a binary','2. 連星のチャープ',
 r"""Two compact bodies in orbit radiate waves at twice their orbital frequency, lose energy, draw closer, orbit faster and radiate more: a runaway that ends in a plunge. At leading order the whole frequency sweep depends on one combination of the masses, the chirp mass, so measuring how fast the pitch rises weighs the system. The sheet is the wave in the orbital plane, a two-armed spiral moving outward at the speed of light.

Try: Choose the masses and the distance and play the last orbits.""",
 r"""軌道を回る二つのコンパクト天体は軌道周波数の二倍の周波数で波を放ち、エネルギーを失って近づき、速く回るようになって、さらに強く放射します。この暴走は最後の落下で終わります。最低次の近似では周波数の上がり方全体が質量の一つの組み合わせ、チャープ質量だけで決まるので、音の高さが上がる速さを測ると連星の質量がわかります。面は軌道面内の波で、光速で外へ広がる二本腕のらせんです。

試す：質量と距離を選び、最後の数周を再生してください。""",
 [('Chirp mass','チャープ質量',r"\mathcal M=\frac{(m_1m_2)^{3/5}}{(m_1+m_2)^{1/5}}"),
  ('Frequency sweep','周波数の上昇',r"f(\tau)=\frac1\pi\Big(\frac{5}{256\,\tau}\Big)^{3/8}\Big(\frac{G\mathcal M}{c^3}\Big)^{-5/8}"),
  ('Strain','ひずみの振幅',r"h=\frac4D\Big(\frac{G\mathcal M}{c^2}\Big)^{5/3}\Big(\frac{\pi f}{c}\Big)^{2/3}")],
 r'For 36 and 29 solar masses, roughly the first detected pair, the chirp mass is 28.1 solar masses and the last stable orbit is reached at a wave frequency of 67.6 Hz. From 20 Hz the signal takes 0.81 s and about 24 cycles to get there; at 410 Mpc the strain at that point is \(1.2\times10^{-21}\). Two neutron stars of 1.4 solar masses each have a chirp mass of 1.22 and spend 158 s and about 5000 cycles above 20 Hz.',
 r'36 と 29 太陽質量、つまり最初に検出された連星に近い組では、チャープ質量は 28.1 太陽質量で、波の周波数が 67.6 Hz のとき最内安定軌道に達します。20 Hz からそこまで信号は 0.81 s、およそ 24 周期かかり、410 Mpc の距離ではそこでのひずみは \(1.2\times10^{-21}\) です。1.4 太陽質量ずつの中性子星の組はチャープ質量が 1.22 で、20 Hz 以上で 158 s、およそ 5000 周期を過ごします。',
 r'This is the leading-order (Newtonian quadrupole) inspiral: accurate early on, increasingly off as the bodies approach, and stopped at the innermost stable circular orbit of the total mass. The plunge, merger and ringdown that follow need numerical relativity, so the field inside the last outgoing wavefront is left flat rather than invented. In the 3D view distances are in units of \(GM/c^2\) and the bodies are drawn much larger than their horizons.',
 r'これは最低次（ニュートン四重極）のインスパイラルです。初めは正確で、天体が近づくにつれてずれが大きくなるので、全質量の最内安定円軌道で止めています。その後の落下、合体、リングダウンには数値相対論が必要なので、最後に外へ出た波面の内側の場は作り話をせずに平らなままにしています。3D 表示の距離の単位は \(GM/c^2\) で、天体は地平面よりずっと大きく描いています。',
 'Why does the frequency rise faster and faster?','なぜ周波数はどんどん速く上がるのですか？',
 r'The power radiated grows like the sixth power of the orbital frequency times a factor in the masses, and a tighter orbit both radiates more and has less energy to lose before the next step in. So each orbit shrinks the separation by more than the last, and the frequency runs away as \(f\propto\tau^{-3/8}\).',
 r'放射される出力は軌道周波数の六乗に質量の因子をかけたものに比例して増え、きつい軌道ほど多く放射し、しかも次に内側へ進むまでに失うべきエネルギーが少ないからです。そのため一周ごとに間隔は前の周より大きく縮み、周波数は \(f\propto\tau^{-3/8}\) のように暴走します。',
 [p('m1','Mass m₁ (M☉)','質量 m₁（M☉）',1,80,0.5,36),p('m2','Mass m₂ (M☉)','質量 m₂（M☉）',1,80,0.5,29),p('dist','Distance D (Mpc)','距離 D（Mpc）',40,2000,10,410)]),
L('gw-antenna','3. Where a detector is deaf','3. 検出器が聞こえない方向',
 r"""An L-shaped interferometer is not equally sensitive in all directions. A wave arriving from straight overhead lies across both arms and gives the largest signal; one arriving in the plane of the arms, along the line midway between them, changes both arms equally and gives none. The response is the antenna pattern, drawn here in 3D around the detector.

Try: Drag the source across the sky, change the wave’s polarization angle, and switch between the plus response, the cross response and their combination.""",
 r"""L 字型の干渉計はすべての方向に同じだけ敏感なわけではありません。真上から来た波は二本の腕に平らにかかって最大の信号を生み、腕の面内で二本の腕のちょうど中間の方向から来た波は二本の腕を同じだけ変えるので信号を生みません。この応答がアンテナパターンで、ここでは検出器のまわりに 3D で描いています。

試す：波源を空でドラッグし、波の偏光角を変え、プラス応答、クロス応答、その組み合わせを切り替えてください。""",
 [('Plus response','プラス応答',r"\begin{aligned}F_+={}&\tfrac12(1+\cos^2\theta)\cos2\phi\cos2\psi\\&{}-\cos\theta\sin2\phi\sin2\psi\end{aligned}"),
  ('Cross response','クロス応答',r"\begin{aligned}F_\times={}&\tfrac12(1+\cos^2\theta)\cos2\phi\sin2\psi\\&{}+\cos\theta\sin2\phi\cos2\psi\end{aligned}"),
  ('Measured strain','測定されるひずみ',r"h=F_+h_++F_\times h_\times")],
 r'From \(\theta=40^\circ\), \(\phi=20^\circ\) with \(\psi=0\): \(F_+=\tfrac12(1+0.587)\times0.766=0.608\) and \(F_\times=\cos40^\circ\sin40^\circ=0.492\), so the polarization-averaged response is \(\sqrt{0.608^2+0.492^2}=0.782\). Averaged over the whole sky and all polarizations, \(F_+^2\) is exactly \(1/5\).',
 r'\(\theta=40^\circ\)、\(\phi=20^\circ\)、\(\psi=0\) からの波では \(F_+=\tfrac12(1+0.587)\times0.766=0.608\)、\(F_\times=\cos40^\circ\sin40^\circ=0.492\) なので、偏光で平均した応答は \(\sqrt{0.608^2+0.492^2}=0.782\) です。全天とすべての偏光で平均すると、\(F_+^2\) はちょうど \(1/5\) になります。',
 r'This is the long-wavelength limit: the arms are taken to be much shorter than the gravitational wavelength, which holds for ground-based detectors at their working frequencies. \(\theta\) is measured from the zenith of the detector, \(\phi\) from the x arm, and \(\psi\) is the polarization angle in the plane of the wave.',
 r'これは長波長の極限で、腕が重力波の波長よりずっと短いとしています。地上の検出器の観測周波数ではこれが成り立ちます。\(\theta\) は検出器の天頂から、\(\phi\) は x 腕から測り、\(\psi\) は波の面内での偏光角です。',
 'Why does the network need detectors in different places and orientations?','なぜ観測網には場所と向きの異なる検出器が必要なのですか？',
 r'Because one detector’s response hides the direction: many directions give the same amplitude, and blind spots give none. Detectors far apart see the wave at different times (up to about 10 ms across the Earth), and differently oriented ones see different mixtures of \(F_+\) and \(F_\times\); together these pin down the sky position and both polarizations.',
 r'一台の検出器の応答では方向がわからないからです。多くの方向が同じ振幅を与え、死角からは何も届きません。離れた検出器は波を異なる時刻（地球の端から端で最大およそ 10 ms 差）に受け、向きの異なる検出器は \(F_+\) と \(F_\times\) の異なる混ざり方を見ます。両者を合わせて空の位置と二つの偏光が決まります。',
 [p('theta','Source angle from zenith θ (°)','波源の天頂角 θ（°）',0,180,1,40),p('phi','Source azimuth φ from the x arm (°)','x 腕からの波源の方位角 φ（°）',0,360,1,20),p('psi','Polarization angle ψ (°)','偏光角 ψ（°）',0,180,5,0),c('mode','Response shown','表示する応答',0,2,1,2,[['F₊','F₊'],['F×','F×'],['Both: √(F₊² + F×²)','両方：√(F₊² + F×²)']])])])
