# Addition by hand: particle accelerators (exec'd by build.py). All three labs are 3D.
extra_sources['pa-cyclotron']=('M. Seidel · Cyclotrons for high-intensity beams (CERN Accelerator School lecture)','https://arxiv.org/abs/1302.1001')
add_expansion('particle-accelerators','Particle accelerators: bending, focusing and riding the wave','加速器：曲げる・絞る・波に乗る',r"""To give a proton the energy of a hundred million volts you could build a hundred-million-volt battery and stand well back. Or you could use a small voltage many times, by bending the proton round and sending it through the same gap again and again.

That one idea runs from the hospital cyclotron that makes isotopes for medical scans to the 27 km ring under Geneva. It raises three questions. What bends the particles round? A magnetic field, which steers without ever speeding anything up. What keeps a beam of billions of particles from spreading into the walls? Magnets shaped like lenses, which have the awkward habit of squeezing in one direction while they spread in the other. And how do the particles meet the accelerating voltage at the right moment, turn after turn? They ride a radio wave, and the wave itself keeps them in step.

These experiments cut open a cyclotron, thread a beam through a line of magnets, and run a ring until something gives: the strength of its magnets, or the light its own particles throw away.""",r"""陽子に 1 億ボルト分のエネルギーを与えたければ、1 億ボルトの電池をつくって、遠くに離れていればよいでしょう。もう 1 つの方法は、小さな電圧を何度も使うことです。陽子の進路を曲げて、同じ隙間に繰り返し通すのです。

この考え方は、医療検査用の放射性物質をつくる病院のサイクロトロンから、ジュネーブの地下にある 27 km の輪まで変わりません。そこから 3 つの問いが生まれます。粒子の進路を曲げるものは何でしょうか。磁場です。磁場は向きを変えるだけで、速さは変えません。何十億個もの粒子の束が広がって壁に当たるのを、どう防ぐのでしょうか。レンズのようにはたらく磁石を使いますが、この磁石には、ある方向に絞ると別の方向に広げてしまうという困った性質があります。では、粒子はどうやって、毎周ちょうどよい瞬間に加速電圧に出会うのでしょうか。電波の波に乗るのです。そして波そのものが、粒子の足並みを保ちます。

ここでの実験では、サイクロトロンを切り開き、磁石の列にビームを通し、輪を限界まで運転します。限界を決めるのは、磁石の強さか、粒子が自分で捨ててしまう光です。""",'physics','Force on a moving charge in a magnetic field; energy and momentum near the speed of light; waves and phase; lenses','磁場の中で動く電荷にはたらく力、光の速さに近いときのエネルギーと運動量、波と位相、レンズ','B. J. Holzer · Introduction to transverse beam dynamics (CERN Accelerator School lecture)','https://arxiv.org/abs/1404.0923',[
L('pa-cyclotron','1. A spiral of small pushes','1. 小さな押しを重ねるらせん',
 r"""Put a slow proton between the poles of a magnet and it runs in a circle. Give it more speed and the circle grows, but the time for one turn does not change: twice as fast, twice as far. That lucky fact is the cyclotron.

Try: Press Inject and watch the timing curve. Then change the field to the shaped one and inject again.

The proton travels inside two hollow copper boxes shaped like the letter D. Inside them there is no electric field and it simply coasts round half a circle. In the gap between them a voltage pushes it. By the time it comes back to the gap from the other side the voltage has reversed, so it is pushed again, and again, each time on to a slightly larger half circle.

Luck runs out as the proton speeds up. Near the speed of light a body acts heavier: it takes more force to bend it and it goes round more slowly than the wave alternates. It reaches the gap later on every turn, until the voltage pushes it backward. In an even field no amount of patience helps, only a higher voltage, which gets the proton out in fewer turns.

The modern answer is to shape the field so that it grows with radius by just the factor the mass does. Then every turn takes the same time again. Such a field would by itself let the beam drift up into the pole, so real machines give the poles spiral ridges that push it back to the middle.""",
 r"""遅い陽子を磁石の極の間に置くと、円を描いて回ります。速くすると円は大きくなりますが、1 周にかかる時間は変わりません。速さが 2 倍なら、道のりも 2 倍だからです。この幸運な事実が、サイクロトロンを可能にします。

試す：「入射する」を押して、タイミングの曲線を見てください。次に、磁場を「形を整えたもの」に変えて、もう一度入射してください。

陽子は、D の字の形をした 2 つの中空の銅の箱の中を進みます。箱の中には電場がなく、陽子はただ半円を描いて回ります。2 つの箱の間の隙間では、電圧が陽子を押します。反対側から隙間に戻ってくるころには電圧の向きが逆になっているので、また押されます。これを繰り返すたびに、少し大きな半円に移っていきます。

陽子が速くなると、幸運は尽きます。光の速さに近づくと、物体は重くなったようにふるまいます。曲げるのに大きな力が要り、1 周の時間が電波の振動より長くなります。周回ごとに隙間に着くのが遅れ、ついには電圧が陽子を逆に押します。一様な磁場では、待っていても解決しません。電圧を上げて、少ない周回で外へ出すしかありません。

今の答えは、質量が増えるのと同じ割合で、磁場を半径とともに強くすることです。そうすれば、どの周回もまた同じ時間で終わります。ただし、この磁場だけではビームが上下にずれて磁極に当たってしまいます。そこで実際の装置では、磁極にらせん状のうねをつけて、ビームを中央に押し戻します。""",
 [('Turns per second','1 秒あたりの周回数',r"f=\frac{eB}{2\pi\gamma m}"),
  ('Radius of a turn','周回の半径',r"r=\frac{p}{eB}"),
  ('Push at the gap','隙間での押し',r"\Delta K=eV\cos\varphi"),
  ('Slip of the timing','タイミングのずれ',r"\Delta\varphi=\pi\Bigl(\frac{f_{\rm radio}}{f}-1\Bigr)"),
  ('Field that keeps time','足並みを保つ磁場',r"B(r)=\gamma(r)\,B_0")],
 r'In a field of 1.5 T a slow proton goes round \(1.602\times10^{-19}\times1.5/(2\pi\times1.673\times10^{-27})=22.9\) million times a second. With 100 kV across the gap and an even field it falls out of step after 50 turns at \(7.7\) MeV, only 27 cm from the center. Doubling the voltage raises that by \(\sqrt2\), to \(10.9\) MeV. With the shaped field it reaches the edge at 50 cm, with 28 MeV after about 140 turns.',
 r'1.5 T の磁場の中で、遅い陽子は 1 秒間に \(1.602\times10^{-19}\times1.5/(2\pi\times1.673\times10^{-27})=2290\) 万回回ります。隙間の電圧が 100 kV で磁場が一様なら、50 周、\(7.7\) MeV で足並みが乱れます。中心からまだ 27 cm のところです。電圧を 2 倍にしても \(\sqrt2\) 倍の \(10.9\) MeV にしかなりません。形を整えた磁場なら、約 140 周、28 MeV で、50 cm の縁に届きます。',
 r'The motion is followed in the middle plane only, with a push at a sharp gap and perfect half circles between; the electric field of a real gap spreads out and also steers the beam. The first few turns, which in reality wind round the ion source, are simplified. The magnet is a generic one with a pole 1.2 m across, and the spiral ridges that a shaped field needs are not drawn. A small lead of the radio frequency, which the slider sets, can buy extra turns.',
 r'運動は中央の面の中だけで追っており、幅のない隙間で押され、その間は完全な半円を描くとしています。実際の隙間の電場は広がりをもち、ビームの向きも少し変えます。実際にはイオン源を避けて回る最初の数周は、簡略化しています。磁石は、磁極の直径が 1.2 m の一般的なもので、形を整えた磁場に必要ならせん状のうねは描いていません。スライダーで電波の周波数を少しずらすと、周回を増やせます。',
 'Why does raising the voltage raise the energy limit in an even field, although each proton is then in the machine for fewer turns?','一様な磁場で電圧を上げると、周回が減るのに、到達できるエネルギーが上がるのはなぜですか？',
 r'Because it is in there for fewer turns. The timing slips a little on every turn, and the slip per turn depends on how heavy the proton has become. With bigger pushes it gains the same energy in fewer turns and so piles up less delay. The limit grows as the square root of the voltage.',
 r'周回が減るからこそです。タイミングは 1 周ごとに少しずつずれ、そのずれは陽子がどれだけ重くなったかで決まります。強く押せば、同じエネルギーを少ない周回で得られるので、遅れがたまりません。限界のエネルギーは、電圧の平方根に比例して上がります。',
 [p('B','Field at the center (T)','中心の磁場（T）',0.5,2,0.05,1.5),p('V','Voltage at the gap (kV)','隙間の電圧（kV）',30,300,5,100),p('df','Radio frequency offset (%)','電波の周波数のずれ（%）',-2,1,0.05,0),c('shape','Field','磁場',0,1,1,0,[['Even','一様'],['Grows with radius','外ほど強い']])]),
L('pa-focusing','2. Squeeze, spread, squeeze','2. 絞る、広げる、また絞る',
 r"""No beam is perfectly parallel. Its particles have small sideways speeds, and over a few kilometers of travel these would carry every one of them into the wall. A beam needs lenses.

Try: Raise the field gradient slowly from zero, and find the point where the beam blows up again.

The lens of an accelerator is a magnet with four poles, north and south by turns. In the exact middle its field is zero, and it grows in proportion to the distance from the middle, so a particle that strays farther is pushed harder. That is just what a lens does. But the laws of magnetism attach a condition: if the magnet pushes strays back toward the middle from left and right, it must push them away from the middle up and down.

So one such magnet alone is no use. Put a second behind it, turned by a quarter circle, and something remarkable happens. A beam leaving a squeezing magnet is narrow when it reaches the spreading one, and near the middle that one hardly pushes. It is wide when it reaches the next squeezing magnet, which pushes it hard. The squeezes win in both directions at once.

There is a limit. If the magnets are so strong that their focal length is less than half their spacing, a particle is thrown right across the axis and arrives at the next magnet farther out than before. Between too weak and too strong there is a wide band where the beam breathes in and out for as long as you like. In the graph of position against angle, each passage puts a dot on one and the same ellipse.""",
 r"""完全に平行なビームはありません。粒子はわずかに横向きの速さをもっていて、数キロメートルも進めば、すべてが壁に当たってしまいます。ビームにはレンズが必要です。

試す：磁場の勾配を 0 からゆっくり上げ、ビームが再び大きく広がってしまう点を見つけてください。

加速器のレンズは、N 極と S 極を交互に 4 つ並べた磁石です。ちょうど真ん中では磁場が 0 で、中心からの距離に比例して強くなります。そのため、遠くへそれた粒子ほど強く押されます。これはまさにレンズのはたらきです。ところが、磁気の法則には条件がついています。左右にそれた粒子を中心へ押し戻す磁石は、上下にそれた粒子を必ず中心から遠ざけるのです。

ですから、1 台だけでは役に立ちません。その後ろに、4 分の 1 回転させたもう 1 台を置くと、驚くことが起こります。絞る磁石を出たビームは、広げる磁石に着くころには細くなっていて、中心の近くではほとんど押されません。次の絞る磁石に着くころには太くなっていて、強く押されます。こうして、どちらの方向でも絞る力が勝ちます。

これには限度があります。磁石が強すぎて、焦点距離が間隔の半分より短くなると、粒子は中心を通り越し、次の磁石に前より外側で着いてしまいます。弱すぎる場合と強すぎる場合の間には広い範囲があり、そこではビームはいつまでも、太くなったり細くなったりを繰り返します。位置と角度の図では、粒子が通るたびに、同じ 1 つの楕円の上に点が打たれます。""",
 [('Focal length of one magnet','磁石 1 台の焦点距離',r"\frac1f\approx\frac{eG\,l}{p}"),
  ('Inside a squeezing magnet','絞る磁石の中',r"x''=-kx,\ \ y''=+ky"),
  ('Through one pair','1 組を通る変化',r"\begin{pmatrix}x\\x'\end{pmatrix}_{\rm out}=M\begin{pmatrix}x\\x'\end{pmatrix}_{\rm in}"),
  ('Condition to stay together','まとまり続ける条件',r"|\operatorname{tr}M|<2\iff f>\tfrac d2"),
  ('Width of the beam','ビームの幅',r"\sigma(s)=\sqrt{\varepsilon\,\beta(s)}")],
 r'A proton of momentum \(1\ \mathrm{GeV}/c\) meets a magnet \(0.4\) m long with a gradient of \(8\) T/m. Its strength is \(k=8/3.336=2.40\ \mathrm{m^{-2}}\), so \(f\approx1/(2.40\times0.4)=1.04\) m. With \(1.5\) m between magnets \(f\) is comfortably above \(0.75\) m, the line is stable, and the beam swings through \(81^\circ\) of its cycle for each pair. Move the magnets \(3\) m apart and \(f\) falls below \(d/2=1.5\) m: the beam is lost.',
 r'運動量 \(1\ \mathrm{GeV}/c\) の陽子が、長さ \(0.4\) m、勾配 \(8\) T/m の磁石を通ります。強さは \(k=8/3.336=2.40\ \mathrm{m^{-2}}\) なので、\(f\approx1/(2.40\times0.4)=1.04\) m です。磁石の間隔が \(1.5\) m なら、\(f\) は \(0.75\) m より十分に大きく、列は安定で、ビームは 1 組ごとに振動の \(81^\circ\) 分だけ進みます。間隔を \(3\) m にすると、\(f\) が \(d/2=1.5\) m を下回り、ビームは失われます。',
 r'The rule \(f>d/2\) is exact for lenses with no length; with magnets \(0.4\) m long, as computed here, the edge shifts by a few percent. All particles have the same energy, they do not push on each other, and the magnets are perfect. The starting beam is the one that fits the line when it is stable, and a fixed round one when it is not. The magnets are drawn at their true cross-section, with bores 12 cm wide, but four times too close together.',
 r'\(f>d/2\) という条件は、長さのないレンズでは厳密です。ここで計算しているような長さ \(0.4\) m の磁石では、境目が数パーセントずれます。粒子のエネルギーはすべて同じで、互いに押し合わず、磁石は理想的なものとしています。最初のビームは、列が安定ならその列に合ったもの、不安定なら決まった丸いものです。磁石の断面は実寸の比率で、穴の直径は 12 cm ですが、間隔は 4 分の 1 に縮めて描いています。',
 'Two lenses of focal length f and −f stand close together. Why do they not cancel?','焦点距離 f と −f の 2 枚のレンズが近くに並んでいます。なぜ打ち消し合わないのですか？',
 r'They would cancel if they stood in exactly the same place. With a distance \(d\) between them a ray crosses the two at different heights, and the lens it crosses farther out has the stronger effect. Working it out gives a net focusing of strength \(d/f^2\), whichever lens comes first.',
 r'まったく同じ場所にあれば打ち消し合います。間に距離 \(d\) があると、光線は 2 枚を違う高さで通り、より外側で通る方のレンズが強くはたらきます。計算すると、どちらが先でも、差し引き \(d/f^2\) の強さで絞ることになります。',
 [p('G','Field gradient (T/m)','磁場の勾配（T/m）',0,20,0.1,8),p('d','Spacing of the magnets (m)','磁石の間隔（m）',1,3,0.1,1.5),p('p','Momentum (GeV/c)','運動量（GeV/c）',0.4,4,0.05,1),p('x0','Particle starts off center (mm)','粒子の出発点のずれ（mm）',-40,40,1,14)]),
L('pa-synchrotron','3. The ring and its limits','3. 輪とその限界',
 r"""To go beyond a cyclotron, stop letting the circle grow. In a synchrotron the particles stay on one ring and the magnets grow stronger in step with the energy, from injection to full power. Only a thin pipe needs to be filled with field, so the ring can be kilometers long.

Try: Press Play and watch the bunch settle. Then switch to electrons and raise the energy.

The push comes from a copper cavity that holds a strong radio wave. Particles do not have to arrive at a perfect moment. One that has a little too much energy runs ahead and reaches the cavity early, where the wave is weaker, and it gets a smaller push. One that has too little arrives late and gets a bigger push. Each is nudged back toward the right energy, so a bunch gathers round one point on the slope of the wave and circles there. Climb the slope to accelerate harder and the region that catches particles shrinks.

What stops you in the end depends on what you accelerate. For protons it is the magnets: to hold a momentum \(p\) on a radius \(\rho\) takes a field \(p/e\rho\), and even superconducting magnets give only about 8 T. The only way up is a longer tunnel.

Electrons fail much sooner, because a charge that is bent gives off light. The energy lost on each turn grows as the fourth power of the energy, and for the same energy it is ten million million times greater for an electron than for a proton. The largest electron ring ever run, 27 km round, lost more than three percent of its energy on every turn. Smaller electron rings turn this failing into a use: their light, from ultraviolet to X-rays, is among the brightest there is.""",
 r"""サイクロトロンを超えるには、円を大きくするのをやめます。シンクロトロンでは、粒子は同じ輪の上を回り続け、入射から最高エネルギーまで、磁石の強さをエネルギーに合わせて上げていきます。磁場で満たすのは細い管の中だけでよいので、輪は何キロメートルにもできます。

試す：再生を押して、粒子の塊が落ち着く様子を見てください。次に電子に切り替えて、エネルギーを上げてください。

押すのは、強い電波をためた銅の空洞です。粒子は、完璧な瞬間に着く必要はありません。エネルギーが少し多い粒子は先に進み、早く空洞に着きます。そのとき波はまだ弱いので、小さく押されます。エネルギーが足りない粒子は遅れて着き、大きく押されます。どちらも正しいエネルギーの方へ戻されるので、粒子の塊は波の斜面の 1 点のまわりに集まって回ります。斜面の高いところに乗せると加速は強くなりますが、粒子を捕まえる領域は小さくなります。

最後に何が限界を決めるかは、加速するものによって違います。陽子では磁石です。運動量 \(p\) の粒子を半径 \(\rho\) に保つには \(p/e\rho\) の磁場が必要で、超伝導磁石でも約 8 T が精一杯です。さらに上を目指すには、トンネルを長くするしかありません。

電子は、ずっと早く限界に達します。進路を曲げられた電荷は光を出すからです。1 周ごとに失うエネルギーは、エネルギーの 4 乗に比例します。同じエネルギーなら、電子の損失は陽子の 10 兆倍です。史上最大の電子の輪は 1 周 27 km で、1 周ごとにエネルギーの 3 パーセント以上を失っていました。小さな電子の輪は、この欠点を長所に変えています。紫外線から X 線までのその光は、人がつくれる最も明るい光の 1 つです。""",
 [('Field to hold the ring','輪に保つ磁場',r"B=\frac{p}{e\rho}"),
  ('Energy lost per turn','1 周で失うエネルギー',r"U_0=\frac{4\pi}{3}\,\frac{r_c\,mc^2\,\beta^3\gamma^4}{\rho}"),
  ('Typical photon','典型的な光子',r"E_c=\frac{3\hbar c\,\gamma^3}{2\rho}"),
  ('One turn in the wave','波の中での 1 周',r"\begin{aligned}w'&=w+a\,\frac{\sin\varphi-\sin\varphi_s}{\cos\varphi_s}\\\varphi'&=\varphi-a\,w'\end{aligned}")],
 r'The largest proton ring keeps 6800 GeV on a bending radius of 2804 m, which takes \(B=6800/(0.2998\times2804)=8.09\) T. Each proton then loses only 5.9 keV per turn. The electron ring that stood in the same tunnel ran at 104.5 GeV on 3026 m. It needed a feeble \(0.115\) T, but every electron lost \(3.5\) GeV per turn, and the cavities had to give it all back.',
 r'最大の陽子の輪は、6800 GeV の陽子を曲げ半径 2804 m に保ちます。必要な磁場は \(B=6800/(0.2998\times2804)=8.09\) T です。このとき陽子が 1 周で失うのは 5.9 keV だけです。同じトンネルにあった電子の輪は、104.5 GeV、3026 m で運転しました。磁場は \(0.115\) T と弱くてすみましたが、電子は 1 周ごとに \(3.5\) GeV を失い、加速空洞がそのすべてを補わなければなりませんでした。',
 r'The ring in the picture is a toy: a real one has hundreds or thousands of magnets, and they fill only part of the circle, so the ring is longer than its bending radius suggests. The fans of light are drawn far wider than the true angle, about \(1/\gamma\). The radio wave picture is for a ring where faster particles come round sooner; in most electron rings and in proton rings at high energy they come round later, and the bunch sits on the falling slope instead. The rate of circling in the graph is fixed, not taken from the ring, and the damping of electron bunches by their own light is left out.',
 r'図の輪は模型です。実際の輪には何百、何千台もの磁石があり、磁石は円周の一部しか占めないので、輪の長さは曲げ半径から考えるより長くなります。光の扇は、実際の角度（約 \(1/\gamma\)）よりはるかに広く描いています。電波の図は、速い粒子ほど早く回ってくる輪についてのものです。多くの電子の輪と、高エネルギーの陽子の輪では、速い粒子ほど遅く回ってくるので、粒子の塊は波の下り坂に乗ります。図の中で粒子が回る速さは固定した値で、輪から計算したものではありません。電子の塊が自分の光で落ち着いていく効果は省いています。',
 'A ring runs electrons at some energy. You want twice the energy with the same loss per turn. How much larger must the bending radius be?','ある輪で電子を回しています。1 周ごとの損失を変えずにエネルギーを 2 倍にするには、曲げ半径を何倍にしなければなりませんか？',
 r'Sixteen times, since the loss goes as \(E^4/\rho\). To keep the same share of the energy lost, eight times would do. This is why the race for higher electron energies has turned to straight machines, where nothing is bent.',
 r'損失は \(E^4/\rho\) に比例するので、16 倍です。失う割合を同じにするだけなら、8 倍ですみます。より高いエネルギーの電子を目指す計画が、進路を曲げない直線の加速器へ向かったのは、このためです。',
 [c('kind','Particle','粒子',0,1,1,1,[['Proton','陽子'],['Electron','電子']]),p('lE',r'Energy, \(\log_{10}E\) in GeV',r'エネルギー \(\log_{10}E\)（GeV）',0,4,0.01,0.9),p('lr',r'Bending radius, \(\log_{10}\rho\) in m',r'曲げ半径 \(\log_{10}\rho\)（m）',0.5,3.6,0.01,1.59),p('ps','How far up the wave (°)','波の斜面の位置（°）',0,60,1,20)])])
