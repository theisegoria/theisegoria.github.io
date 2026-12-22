# Addition by hand: landmark experiments of the junior lab (exec'd by build.py). Lab 3 is 3D.
add_expansion('landmark-experiments','Landmark experiments: the junior lab','歴史的実験：物理学実験室',
 r"Three experiments that every junior physics lab repeats, recreated with the numbers their authors published: Millikan's photoelectric line that measured Planck's constant, the 4.9 volt steps Franck and Hertz found in mercury vapor, and the X-rays Compton saw lengthen as they bounced off electrons.",
 r"どの大学の物理学実験でもくり返される三つの実験を、著者たちが発表した数値で再現します。プランク定数を測ったミリカンの光電効果の直線、フランクとヘルツが水銀蒸気の中に見つけた 4.9 ボルトの段差、そしてコンプトンが見た、電子に当たって波長が伸びる X 線です。",
 'physics',r'Measurement uncertainty and straight-line fits, the Bohr atom, photons and relativistic momentum',r'測定の不確かさと直線の当てはめ、ボーアの原子模型、光子と相対論的運動量',
 r'MIT OpenCourseWare · Experimental Physics I and II, Junior Lab','https://ocw.mit.edu/courses/8-13-14-experimental-physics-i-ii-junior-lab-fall-2016-spring-2017/',[
L('le-photoelectric','1. The photoelectric effect: Millikan measures Planck’s constant','1. 光電効果：ミリカンがプランク定数を測る',
 r"""In 1905 Einstein proposed that light of frequency \(\nu\) arrives in quanta of energy \(h\nu\), and that an electron freed from a metal leaves with at most \(h\nu-e\phi\), where \(e\phi\) is the work function. The prediction is sharp: the retarding voltage \(V_0\) that just stops the fastest electrons should grow in a straight line with frequency, with the same slope \(h/e\) for every metal, and should not depend on how bright the light is.

Try: The right figure is the graph that settled the question: fit it yourself with the two handles.

Robert Millikan expected it to fail. He built a vacuum apparatus in which a knife, worked by magnets from outside the tube, shaved fresh surfaces of sodium, lithium and potassium; he lit them with six lines of a mercury arc and measured the photocurrent against the retarding voltage, correcting for the contact potential of 2.51 V between the metals. His 1916 paper found the straight line exactly as predicted, with slope \(4.128\times10^{-15}\) V s and threshold \(\nu_0=43.9\times10^{13}\) Hz for sodium, and gave \(h=6.57\times10^{-27}\) erg s. The left figure shows how the current falls to zero at \(V_0\), and why brighter light changes the current but not the cutoff.""",
 r"""1905 年、アインシュタインは、振動数 \(\nu\) の光はエネルギー \(h\nu\) の量子としてやって来て、金属から飛び出す電子のエネルギーは最大でも \(h\nu-e\phi\) だと提案しました。\(e\phi\) は仕事関数です。この予言ははっきりしています。最も速い電子をちょうど止める阻止電圧 \(V_0\) は振動数とともに直線的に増え、その傾き \(h/e\) はどの金属でも同じで、光の明るさにはよらないはずです。

試す：右の図が決着をつけたグラフです。二つのハンドルで自分で当てはめてみてください。

ロバート・ミリカンは、これが外れると考えていました。彼は真空装置を作り、管の外から磁石で動かすナイフでナトリウム、リチウム、カリウムの新しい表面を削り出し、水銀アークの六本の線を当てて、阻止電圧に対する光電流を測りました。金属どうしの接触電位 2.51 V も補正しています。1916 年の論文では、予言どおりの直線が見つかり、ナトリウムについて傾き \(4.128\times10^{-15}\) V s、しきい値 \(\nu_0=43.9\times10^{13}\) Hz を得て、\(h=6.57\times10^{-27}\) erg s を与えました。左の図は、電流が \(V_0\) で 0 に落ちる様子と、明るい光が電流は変えても遮断点は変えないことを示します。""",
 [("Einstein's equation",'アインシュタインの式',r"eV_0=h\nu-e\phi"),
  ('Stopping voltage','阻止電圧',r"V_0=\frac{h}{e}(\nu-\nu_0)"),
  ("Millikan's slope",'ミリカンの傾き',r"\frac{h}{e}=4.128\times10^{-15}\ \mathrm{V\,s}")],
 r'Take the two extreme lines. At 5461 Å, \(\nu=5.490\times10^{14}\) Hz and Millikan’s line gives \(V_0=0.454\) V; at 2535 Å, \(\nu=11.826\times10^{14}\) Hz and \(V_0=3.070\) V. The slope is 2.616 V over \(6.336\times10^{14}\) Hz, that is \(4.128\times10^{-15}\) V s. Multiplied by today’s \(e=1.602\times10^{-19}\) C it gives \(h=6.614\times10^{-34}\) J s, 0.2% below the exact \(6.626\times10^{-34}\) J s; with Millikan’s own \(e=4.774\times10^{-10}\) esu it gives \(6.57\times10^{-27}\) erg s. The intercept, \(\nu_0=4.39\times10^{14}\) Hz or about 6830 Å, means that the work function of sodium is \(h\nu_0=1.81\) eV: red light cannot free its electrons, however bright it is.',
 r'両端の二本の線を使います。5461 Å では \(\nu=5.490\times10^{14}\) Hz で、ミリカンの直線は \(V_0=0.454\) V を与えます。2535 Å では \(\nu=11.826\times10^{14}\) Hz で \(V_0=3.070\) V です。傾きは \(6.336\times10^{14}\) Hz あたり 2.616 V、つまり \(4.128\times10^{-15}\) V s です。現在の \(e=1.602\times10^{-19}\) C を掛けると \(h=6.614\times10^{-34}\) J s となり、厳密な \(6.626\times10^{-34}\) J s より 0.2% 小さいだけです。ミリカン自身の \(e=4.774\times10^{-10}\) esu を使うと \(6.57\times10^{-27}\) erg s になります。切片 \(\nu_0=4.39\times10^{14}\) Hz、約 6830 Å は、ナトリウムの仕事関数が \(h\nu_0=1.81\) eV であることを意味します。赤い光は、どれほど明るくてもナトリウムの電子を放出させません。',
 r'The six points are placed on Millikan’s published line at the six mercury wavelengths he used, not read from his tables. The shape of each retarding curve comes from a simple model of the emitter (electron energies spread evenly up to the maximum, emitted with a cosine law); real curves have a slower approach to the cutoff, which is why Millikan took such care locating it.',
 r'六つの点は、ミリカンが使った六つの水銀の波長で、彼が発表した直線の上に置いたもので、彼の表から読み取ったものではありません。各阻止曲線の形は放出面の簡単なモデル（電子のエネルギーが最大値まで一様に分布し、余弦則で放出される）によるものです。実際の曲線は遮断点へもっとゆっくり近づくので、ミリカンはその位置を決めるのに大変な注意を払いました。',
 'Why does brighter light not raise the stopping voltage?','光を明るくしても遮断電圧が上がらないのはなぜですか？',
 r'Brighter light delivers more photons, not more energetic ones. Each electron takes the energy of a single photon, \(h\nu\), so the fastest electron and hence \(V_0\) depend only on the frequency; the intensity sets only how many electrons flow.',
 r'明るい光は光子の数を増やすだけで、1 個ずつのエネルギーは増やしません。電子 1 個は光子 1 個のエネルギー \(h\nu\) を受け取るので、最も速い電子、したがって \(V_0\) は振動数だけで決まります。強度が決めるのは流れる電子の数だけです。',
 [c('line','Mercury line','水銀の線',0,5,1,2,[['5461 Å','5461 Å'],['4339 Å','4339 Å'],['4047 Å','4047 Å'],['3650 Å','3650 Å'],['3125 Å','3125 Å'],['2535 Å','2535 Å']]),p('inten','Light intensity (relative)','光の強さ（相対値）',0.1,1,0.05,1),c('fit',"Millikan's line","ミリカンの直線",0,1,1,0,[['Hide','隠す'],['Show','表示']])]),
L('le-franck-hertz','2. Franck and Hertz: the 4.9 eV step of mercury','2. フランクとヘルツ：水銀の 4.9 eV の段差',
 r"""In 1914 James Franck and Gustav Hertz sent slow electrons through mercury vapor. Electrons from a hot cathode are accelerated toward a wire grid by a voltage \(U\), and must then climb a small retarding voltage \(U_r\) to reach the collecting anode. If atoms could absorb any amount of energy, the anode current would simply grow with \(U\).

Try: Follow one electron through the tube in the first figure, and see where the current falls in the second as the voltage sweeps.

Franck and Hertz found instead that it rose, fell sharply, and rose again, with maxima 4.9 V apart. Below 4.9 eV an electron bounces elastically off a mercury atom, about 366 000 times heavier, and loses almost nothing; once it has 4.9 eV it can lift the atom into its first excited state and give up exactly that much. Each time one more such collision fits between cathode and grid, a batch of electrons arrives at the grid with too little energy to pass \(U_r\), and the current falls.

In a second paper the same year they showed that the vapor then emits ultraviolet light at 2536 Å, whose photons carry \(hc/\lambda=4.89\) eV. They first read the 4.9 V as the ionization energy of mercury; within a few years it was understood as the first excitation energy of Bohr’s atom, and the experiment became the first direct proof that atomic energy levels are discrete. The first figure follows one electron through the tube; the second records the current as the voltage sweeps.""",
 r"""1914 年、ジェイムス・フランクとグスタフ・ヘルツは、遅い電子を水銀蒸気の中に通しました。熱した陰極から出た電子は電圧 \(U\) で金網の格子に向かって加速され、そのあと小さな阻止電圧 \(U_r\) を登って集電用の陽極に届かなければなりません。原子がどんな量のエネルギーでも吸収できるなら、陽極電流は \(U\) とともに単純に増えるはずです。

試す：一つ目の図で管の中の電子 1 個を追い、二つ目の図で電圧の掃引とともに電流が落ちるところを見てください。

ところがフランクとヘルツが見つけたのは、電流が増え、急に落ち、また増えることで、その極大は 4.9 V 間隔でした。4.9 eV より下では、電子は約 36.6 万倍重い水銀原子に弾性的にはね返され、ほとんどエネルギーを失いません。4.9 eV をもつと、原子を最初の励起状態に持ち上げ、ちょうどその量を手放せます。陰極と格子の間にこの衝突がもう一回収まるたびに、一群の電子は \(U_r\) を越えるには足りないエネルギーで格子に着き、電流が落ちます。

同じ年の二本目の論文で、彼らは蒸気がそのとき 2536 Å の紫外線を出すことを示しました。その光子は \(hc/\lambda=4.89\) eV をもっています。彼らは最初 4.9 V を水銀の電離エネルギーと読みましたが、数年のうちにボーアの原子の最初の励起エネルギーだと理解され、この実験は原子のエネルギー準位がとびとびであることの最初の直接の証明になりました。一つ目の図は管の中の電子 1 個を追い、二つ目の図は電圧を掃引したときの電流を記録します。""",
 [('Voltages of the maxima','極大の電圧',r"U_n=U_c+\frac{nE_1}{e}"),
  ('First excitation energy','最初の励起エネルギー',r"E_1=4.886\ \mathrm{eV}"),
  ('Light emitted','放出される光',r"\lambda=\frac{hc}{E_1}=253.7\ \mathrm{nm}")],
 r'With a contact potential of 2.0 V and \(U=12\) V, electrons reach the grid with 10.0 eV. They make two inelastic collisions, at \(x/d=0.49\) and \(0.98\), and arrive with \(10.0-9.77=0.23\) eV, less than the 1.5 eV needed to climb \(U_r\), so at this voltage the current is near a minimum. At \(U=11.5\) V they arrive with 9.5 eV, make only one collision, keep 4.61 eV and reach the anode. In the ideal model the falls begin at \(U=2.0+4.886n\) V: 6.9, 11.8, 16.7, 21.5 and 26.4 V, always 4.886 V apart. The light the excited atoms emit has \(\lambda=1239.8/4.886\) nm, that is 253.7 nm, the line Franck and Hertz recorded at 2536 Å.',
 r'接触電位が 2.0 V で \(U=12\) V のとき、電子は 10.0 eV で格子に着きます。途中で \(x/d=0.49\) と \(0.98\) の 2 回の非弾性衝突をして、\(10.0-9.77=0.23\) eV で到着します。これは \(U_r\) を登るのに必要な 1.5 eV より小さいので、この電圧では電流はほぼ極小です。\(U=11.5\) V では電子は 9.5 eV で着き、衝突は 1 回だけで、4.61 eV を残して陽極に届きます。理想的なモデルでは、落ち込みは \(U=2.0+4.886n\) V、つまり 6.9、11.8、16.7、21.5、26.4 V で始まり、いつも 4.886 V 間隔です。励起された原子が出す光は \(\lambda=1239.8/4.886\) nm、つまり 253.7 nm で、フランクとヘルツが 2536 Å として記録した線です。',
 r'In the model every electron loses 4.886 eV the instant it reaches it, arrival energies have a Gaussian spread of 0.2 eV, and the current envelope rises as \(E^{3/2}\) in arbitrary units. On a rising curve each maximum sits a little before its fall, so the maxima are slightly closer together than the falls. Real curves are rounder and sit on a background, and their spacing grows slightly with \(n\), because electrons travel about a mean free path past the threshold before they collide. At higher vapor pressure other levels of mercury, at 4.67 and 6.70 eV, also show.',
 r'このモデルでは、どの電子も 4.886 eV に達した瞬間にそれを失い、到着エネルギーには 0.2 eV のガウス分布の広がりがあり、電流の包絡線は任意単位で \(E^{3/2}\) のように増えます。増えていく曲線では極大が落ち込みの少し手前に来るので、極大どうしの間隔は落ち込みどうしの間隔よりわずかに狭くなります。実際の曲線はもっと丸く、背景の上に乗っていて、間隔は \(n\) とともにわずかに広がります。電子は衝突するまでに、しきい値を過ぎてから平均自由行程ほど進むからです。蒸気圧が高いと、4.67 eV や 6.70 eV にある水銀のほかの準位も現れます。',
 'Why does the anode current fall each time the voltage passes another 4.9 V?','電圧がさらに 4.9 V 増えるごとに陽極電流が落ちるのはなぜですか？',
 r'A mercury atom accepts energy only in the lump of 4.9 eV needed to excite it. Each extra 4.9 V lets one more such collision happen before the grid, and electrons that have just lost 4.9 eV near the grid cannot climb the retarding voltage to the anode.',
 r'水銀原子は、励起に必要な 4.9 eV のかたまりでしかエネルギーを受け取りません。電圧が 4.9 V 増えるごとに、格子の手前でもう一回の衝突が起こり、格子の近くで 4.9 eV を失ったばかりの電子は阻止電圧を登って陽極に届けません。',
 [p('U',r'Accelerating voltage \(U\) (V)',r'加速電圧 \(U\)（V）',0,30,0.1,12),p('Ur',r'Retarding voltage \(U_r\) (V)',r'阻止電圧 \(U_r\)（V）',0,3,0.1,1.5),p('Uc',r'Contact potential \(U_c\) (V)',r'接触電位 \(U_c\)（V）',0,3,0.1,2)]),
L('le-compton','3. Compton scattering: X-rays that recoil off electrons','3. コンプトン散乱：電子とはね返り合う X 線',
 r"""By 1922 it was known that X-rays are waves, since crystals diffract them. A wave scattered by a free electron sets it oscillating at the wave’s own frequency, so the scattered wave should keep the incident wavelength.

Try: Swing the arm to watch the modified line move away from the unmodified one.

Arthur Compton, at Washington University in St. Louis, sent the K\(\alpha\) line of molybdenum, 0.708 Å, onto a block of graphite and analyzed the rays scattered through \(\theta\) with a calcite Bragg spectrometer on a movable arm. At \(90^\circ\) he found two lines: one at the original wavelength and one at 0.730 Å.

He explained the second by treating the X-ray as a particle of energy \(h\nu\) and momentum \(h/\lambda\) that collides with a free electron. Conservation of energy and momentum, with relativistic kinematics for the electron, gives a shift \(\Delta\lambda=(h/m_ec)(1-\cos\theta)\) that depends on neither the wavelength nor the scattering material, with \(h/m_ec=0.0243\) Å.

The measured 0.022 Å against the predicted 0.024 Å, and the recoil electrons seen in cloud chambers in 1923, persuaded most physicists that light carries momentum in quanta. The unmodified line comes from inner electrons bound so tightly that the whole atom takes the recoil, and its shift is far too small to see.""",
 r"""1922 年には、X 線は結晶で回折されるので波であることが知られていました。自由な電子に散乱される波は、電子を波自身の振動数で振動させるので、散乱波は入射波と同じ波長をもつはずです。

試す：腕を回して、変化した線が変化しない線から離れていく様子を見てください。

セントルイスのワシントン大学にいたアーサー・コンプトンは、モリブデンの K\(\alpha\) 線、0.708 Å をグラファイトのブロックに当て、角度 \(\theta\) に散乱された X 線を、動く腕に載せた方解石のブラッグ分光器で調べました。\(90^\circ\) で彼は二本の線を見つけました。一本はもとの波長、もう一本は 0.730 Å にありました。

彼は二本目の線を、エネルギー \(h\nu\)、運動量 \(h/\lambda\) の粒子としての X 線が自由電子と衝突したものとして説明しました。エネルギーと運動量の保存を、電子には相対論的な運動学を使って適用すると、ずれ \(\Delta\lambda=(h/m_ec)(1-\cos\theta)\) が得られ、これは波長にも散乱体の物質にもよりません。\(h/m_ec=0.0243\) Å です。

予言の 0.024 Å に対する測定値 0.022 Å と、1923 年に霧箱で見つかった反跳電子が、光は運動量を量子として運ぶことをほとんどの物理学者に納得させました。変化しない線は、原子全体が反跳を引き受けるほど強く束縛された内側の電子によるもので、そのずれは小さすぎて見えません。""",
 [('Compton shift','コンプトンのずれ',r"\lambda'-\lambda_0=\frac{h}{m_ec}(1-\cos\theta)"),
  ('Compton wavelength','コンプトン波長',r"\frac{h}{m_ec}=2.4263\times10^{-12}\ \mathrm{m}"),
  ("Bragg's law",'ブラッグの法則',r"2d\sin\theta_B=\lambda")],
 r'For Compton’s line, \(\lambda_0=0.708\) Å at \(\theta=90^\circ\), the shift is \(h/m_ec=0.0243\) Å, so \(\lambda^{\prime}=0.7323\) Å, against the 0.730 Å he measured. The photon energy drops from 17.51 keV to 16.93 keV, and the electron recoils with 580 eV at \(44.0^\circ\) to the beam. On calcite (\(2d=6.058\) Å) the two lines reflect at Bragg angles of \(6.71^\circ\) and \(6.94^\circ\), less than a quarter of a degree apart, which is why the spectrometer needed narrow slits. At \(135^\circ\) the shift is 0.0414 Å and the electron takes 968 eV. For his gamma rays of 0.022 Å the same shift is enormous: at \(135^\circ\) he measured 0.068 Å against 0.063 Å predicted.',
 r'コンプトンの線 \(\lambda_0=0.708\) Å で \(\theta=90^\circ\) のとき、ずれは \(h/m_ec=0.0243\) Å なので \(\lambda^{\prime}=0.7323\) Å となり、彼の測定値は 0.730 Å でした。光子のエネルギーは 17.51 keV から 16.93 keV に下がり、電子はビームに対して \(44.0^\circ\) の方向に 580 eV で反跳します。方解石（\(2d=6.058\) Å）では、二本の線は \(6.71^\circ\) と \(6.94^\circ\) のブラッグ角で反射し、その差は 4 分の 1 度もありません。そのため分光器には細いスリットが必要でした。\(135^\circ\) ではずれは 0.0414 Å で、電子は 968 eV を受け取ります。0.022 Å のガンマ線では同じずれがとても大きく、\(135^\circ\) で彼が測ったのは 0.068 Å、予言は 0.063 Å でした。',
 r'Peak heights use a simple two-term model of the carbon atom and are schematic; the width of the modified line, from the motion of the electrons, is modeled as a Gaussian. Compton’s 0.708 Å is his value for molybdenum K\(\alpha\); modern tables give 0.7093 and 0.7136 Å for its two components. The apparatus is drawn after his description, not to scale, and the arm stops at \(20^\circ\) and \(150^\circ\).',
 r'ピークの高さは炭素原子の簡単な二項モデルによるもので、模式的です。電子の運動による変化した線の幅は、ガウス分布でモデル化しています。コンプトンの 0.708 Å はモリブデンの K\(\alpha\) についての彼の値で、現代の表ではその二つの成分は 0.7093 Å と 0.7136 Å です。装置は彼の記述をもとに描いたもので、縮尺は正確ではなく、腕は \(20^\circ\) と \(150^\circ\) で止まります。',
 'Why does the Compton shift not depend on the incident wavelength?','コンプトンのずれが入射波長によらないのはなぜですか？',
 r'Writing the photon momentum as \(h/\lambda\), energy and momentum conservation give a change in \(1/p\), that is in \(\lambda/h\), fixed by the electron mass and the angle alone. The shift \((h/m_ec)(1-\cos\theta)\) is the same absolute amount for every wavelength, which is why it is easy to see for X-rays and invisible for light.',
 r'光子の運動量を \(h/\lambda\) と書くと、エネルギーと運動量の保存から、\(1/p\)、つまり \(\lambda/h\) の変化が電子の質量と角度だけで決まります。ずれ \((h/m_ec)(1-\cos\theta)\) はどの波長でも同じ絶対量なので、X 線では見やすく、可視光では見えないのです。',
 [p('th',r'Scattering angle \(\theta\) (degrees)',r'散乱角 \(\theta\)（度）',20,150,1,120),c('src','X-ray anode','X 線管の陽極',0,2,1,1,[['Copper (1.542 Å)','銅（1.542 Å）'],['Molybdenum (0.708 Å)','モリブデン（0.708 Å）'],['Tungsten (0.209 Å)','タングステン（0.209 Å）']])])])
