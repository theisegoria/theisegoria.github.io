# Addition by hand: acoustics (exec'd by build.py after batch-six.py).
extra_sources['chladni']=('Arthur W. Leissa · Vibration of Plates, NASA SP-160 (1969), ch. 4','https://ntrs.nasa.gov/citations/19700009156')
extra_sources['doppler-mach']=('Richard Feynman, Robert Leighton and Matthew Sands · The Feynman Lectures on Physics, vol. I, ch. 51: Waves','https://www.feynmanlectures.caltech.edu/I_51.html')
add_expansion('acoustics','Acoustics: strings, plates and moving sources','音響学：弦、板、動く音源','Sound is a small pressure wave, and almost everything interesting about it comes from boundaries and motion. Where a string is plucked decides which harmonics it can never play, and a bow sustains a single circulating kink that is neither pluck nor strike. A vibrating plate draws its own standing waves in sand. And a source that moves squeezes its wavefronts ahead of it until, past the speed of sound, they fold into a cone.','音は小さな圧力の波で、その面白さのほとんどは境界と運動から生まれます。弦をどこで弾くかで、決して鳴らせない倍音が決まり、弓は弾くのとも打つのとも違う、めぐり続ける一つの折れ目を保ちます。振動する板は自分の定在波を砂で描きます。そして動く音源は前方の波面を押し縮め、音速を超えると波面は円錐に折りたたまれます。','physics','The wave equation, Fourier series and standing waves','波動方程式、フーリエ級数、定在波','Neville H. Fletcher and Thomas D. Rossing · The Physics of Musical Instruments, 2nd ed. (Springer, 1998)','https://doi.org/10.1007/978-0-387-21603-4',[
L('string-harmonics','1. Where you pluck decides what you hear','1. どこを弾くかで聞こえる音が決まる',
 r"""A string fixed at both ends can vibrate only in modes sin(nπx/L), at frequencies n times the fundamental. Pluck it at a point and the initial triangle is a sum of those modes with amplitudes proportional to sin(nπβ)/n², where β is the pluck point as a fraction of the length: any mode with a node at the pluck point cannot be excited at all.

Try: Choose the excitation, drag the point along the string, and compare the spectra and the force the string puts on the bridge.

A narrow hammer blow gives every mode the same kick, so the harmonics fall off only as 1/n. A bow does something different again: the string sticks to the bow, then slips back, and the result is Helmholtz motion, a single sharp corner running round two parabolas once per period.""",
 r"""両端を固定した弦は sin(nπx/L) というモードでしか振動できず、その周波数は基音の n 倍です。ある点で弾くと、最初の三角形はこれらのモードの和になり、振幅は sin(nπβ)/n² に比例します。β は弾く点の位置を長さに対する割合で表したものです。弾く点に節があるモードはまったく励起できません。

試す：励起の仕方を選び、弦に沿って点をドラッグし、スペクトルと弦が駒に及ぼす力を比べてください。

細いハンマーで打つとすべてのモードに同じ衝撃が加わるので、倍音は 1/n でしか減りません。弓はまた別のことをします。弦は弓に張り付き、それから滑り戻り、その結果がヘルムホルツ運動です。一つの鋭い角が、一周期に一回、二つの放物線をめぐって走ります。""",
 [('Plucked string','弾いた弦',r"\begin{aligned}&y_{\rm pluck}(x,t)\\&\quad=\sum_{n\ge1}\frac{2h\sin n\pi\beta}{n^2\pi^2\beta(1-\beta)}\sin\frac{n\pi x}{L}\cos\omega_nt\end{aligned}"),
  ('Mode frequencies','モードの振動数',r"\omega_n=\frac{n\pi}{L}\sqrt{\frac{T}{\mu}}"),
  ('Bowed string','弓でこすった弦',r"y_{\rm Helmholtz}\propto\sum_{n\ge1}\frac{1}{n^2}\sin\frac{n\pi x}{L}\sin\omega_nt")],
 r'A violin A string at 440 Hz plucked at \(\beta=1/5\) has no 5th, 10th or 15th harmonic (2200, 4400 and 6600 Hz), and 43.8% of its vibrational energy is in the fundamental; plucked at the middle, only odd harmonics sound and the fundamental holds \(8/\pi^2=81.1\%\). Bowed at \(\beta=0.1\), the string under the bow moves with the bow for 90% of each period and slips back at 9 times the bow speed, so a bow drawn at 0.2 m/s gives a slip at 1.8 m/s. In ideal Helmholtz motion the fundamental holds \(6/\pi^2=60.8\%\) of the energy whatever \(\beta\) is.',
 r'440 Hz のヴァイオリンの A 線を \(\beta=1/5\) で弾くと、第 5、第 10、第 15 倍音（2200、4400、6600 Hz）がなく、振動エネルギーの 43.8% が基音にあります。真ん中で弾くと奇数次の倍音だけが鳴り、基音は \(8/\pi^2=81.1\%\) を占めます。\(\beta=0.1\) で弓を当てると、弓の下の弦は各周期の 90% は弓とともに動き、弓の速さの 9 倍で滑り戻ります。弓を 0.2 m/s で引けば滑りは 1.8 m/s です。理想的なヘルムホルツ運動では、\(\beta\) によらず基音がエネルギーの \(6/\pi^2=60.8\%\) を占めます。',
 r'The string here is ideal: perfectly flexible, lossless and fixed to rigid ends, so every harmonic is an exact multiple of the fundamental and the shape repeats for ever. Real strings are slightly stiff, which raises the upper partials (strongly so in pianos), and the bridge is not rigid, which is how sound gets out. The Helmholtz corner is drawn perfectly sharp; on a real violin it is rounded by the bow’s width and the string’s stiffness, and Raman showed that the stick phase carries small ripples. The time axis is slowed enormously.',
 r'ここでの弦は理想的で、完全にしなやかで損失がなく、剛体の両端に固定されています。そのためどの倍音も基音のちょうど整数倍で、形は永遠に繰り返します。実際の弦はわずかに曲げ剛性をもち、上の部分音を高めます（ピアノではそれが顕著です）。また駒は剛体ではなく、それが音が外へ出る道です。ヘルムホルツ運動の角は完全に鋭く描いていますが、実際のヴァイオリンでは弓の幅と弦の剛性で丸まり、ラマンは張り付きの間に小さな波打ちがあることを示しました。時間軸は大幅に遅くしています。',
 'Why is the 5th harmonic missing when you pluck at one fifth of the length?','長さの五分の一の所で弾くと、なぜ第 5 倍音が欠けるのですか？',
 r'Mode 5 has nodes at \(x=L/5,2L/5,\dots\), so its shape is zero exactly where the string was pulled. The amplitude of a mode is the overlap \(\int y_0(x)\sin(5\pi x/L)\,dx\) of the initial shape with the mode, and for a triangle this overlap is proportional to the mode’s value at the corner, \(\sin(5\pi\beta)=\sin\pi=0\). The same holds for the 10th, 15th and every multiple, which all share that node.',
 r'モード 5 は \(x=L/5,2L/5,\dots\) に節をもつので、弦を引っ張ったちょうどその場所でその形は 0 です。モードの振幅は初期の形とモードの重なり \(\int y_0(x)\sin(5\pi x/L)\,dx\) で、三角形ではこの重なりは角でのモードの値 \(\sin(5\pi\beta)=\sin\pi=0\) に比例します。同じ節を共有する第 10、第 15 などすべての倍数についても同じことが成り立ちます。',
 [c('mode','Excitation','励起',0,2,1,0,[['Plucked','弾く'],['Struck','打つ'],['Bowed','弓']]),p('beta','Point β along the string','弦上の位置 β',0.04,0.5,0.01,0.2)]),
L('chladni','2. Chladni figures','2. クラドニ図形',
 r"""In 1787 Ernst Chladni scattered sand on a metal plate clamped at its center and bowed its edge. The plate rang at one of its natural frequencies, the sand danced away from the parts that moved and settled along the nodal lines that stayed still, drawing the standing wave.

Try: Choose a mode in the gallery, flip the sign, and press Play to sprinkle the sand.

A square plate with free edges has no exact formula for its modes, but the classic approximation cos(mπx)cos(nπy) ± cos(nπx)cos(mπy) captures the patterns: each product alone has straight nodal lines, and the plus and minus combinations bend them into rings, diagonals and stars.""",
 r"""1787 年、エルンスト・クラドニは中心を固定した金属板に砂をまき、その縁を弓でこすりました。板は固有振動数の一つで鳴り、砂は動く部分から跳ね飛ばされ、静止したままの節線に沿って落ち着き、定在波を描きました。

試す：一覧でモードを選び、符号を切り替え、再生を押して砂をまいてください。

縁が自由な正方形の板のモードには厳密な式がありませんが、昔からの近似 cos(mπx)cos(nπy) ± cos(nπx)cos(mπy) が模様をとらえます。それぞれの積だけでは節線はまっすぐですが、プラスとマイナスの組み合わせはそれを輪や対角線や星形に曲げます。""",
 [('Plate equation','板の方程式',r"D\nabla^4w=\rho h\,\omega^2w"),
  ('Approximate modes','近似的なモード',r"\begin{aligned}w_{mn}^{\pm}(x,y)\approx{}&\cos m\pi x\cos n\pi y\\&{}\pm\cos n\pi x\cos m\pi y\end{aligned}"),
  ('Frequency','振動数',r"\omega\propto k^2=\pi^2(m^2+n^2)")],
 r'The three lowest modes of a free square plate show why the approximation is only a guide. Mode (1, 1), with a cross of nodal lines along the midlines, is the plate twisting. The pair \((2,0)\pm(0,2)\) gives two famous figures: the minus sign makes \(\cos2\pi x=\cos2\pi y\), whose nodal lines are the two diagonals, and the plus sign gives a closed ring. Here both have \(m^2+n^2=4\), twice the twisting mode. Leissa’s accurate values for a plate with Poisson ratio 0.3 put them at about 1.46 and 1.80 times the twisting mode: the free edges split the pair.',
 r'自由な正方形板の最も低い三つのモードを見ると、この近似が目安にすぎない理由がわかります。中央線に沿って十字の節線をもつモード (1, 1) は、板のねじれです。組 \((2,0)\pm(0,2)\) は二つの有名な図形を与えます。マイナスの符号では \(\cos2\pi x=\cos2\pi y\) となり、節線は二本の対角線です。プラスの符号では閉じた輪になります。ここではどちらも \(m^2+n^2=4\) で、ねじれのモードの二倍です。ポアソン比 0.3 の板についてのリーサの正確な値では、それぞれねじれのモードの約 1.46 倍と 1.80 倍で、自由端がこの組を分けています。',
 r'The patterns are the classic approximation, not exact solutions: the products of cosines have zero slope at the edges, as a free edge needs, but they do not make the bending moment and twisting force vanish there as well, so frequencies are only roughly right and some patterns are distorted near the edges. The sand is a random walk whose step grows with the local amplitude, which is enough to herd it onto the nodal lines; real sand bounces ballistically, and very fine powder can instead collect at the antinodes, carried by air currents, as Faraday showed.',
 r'模様は昔からの近似であり、厳密解ではありません。余弦の積は、自由端に必要なように縁で傾きが 0 になりますが、そこで曲げモーメントとねじりの力まで 0 にはしないので、周波数はおおよそしか合わず、縁の近くでは模様がゆがむものもあります。砂は、その場の振幅とともに歩幅が大きくなるランダムウォークとして動かしており、それだけで節線へ追い込むのに十分です。実際の砂は放物運動で跳ねます。ファラデーが示したように、とても細かい粉は空気の流れに運ばれて、逆に腹に集まることがあります。',
 'Why do the + and − versions of a mode draw different figures at the same frequency?','あるモードの + 版と − 版は、なぜ同じ周波数で別の図形を描くのですか？',
 r'Because \(\cos m\pi x\cos n\pi y\) and \(\cos n\pi x\cos m\pi y\) are two different standing waves with the same \(m^2+n^2\), so in the approximation they share a frequency, and any combination of them is also a mode. The symmetry of the square picks out the two combinations that are symmetric and antisymmetric under swapping \(x\) and \(y\), and these draw different nodal lines; the antisymmetric one always has the diagonal \(x=y\) as a nodal line. On a real plate the free edges couple the two products and push the two combinations to slightly different frequencies.',
 r'\(\cos m\pi x\cos n\pi y\) と \(\cos n\pi x\cos m\pi y\) は \(m^2+n^2\) が同じ別々の定在波なので、近似の中では周波数が同じで、その任意の組み合わせもまたモードになるからです。正方形の対称性は、\(x\) と \(y\) の入れ替えについて対称な組み合わせと反対称な組み合わせを選び出し、これらは別々の節線を描きます。反対称なものは必ず対角線 \(x=y\) を節線にもちます。実際の板では自由端が二つの積を結びつけ、二つの組み合わせをわずかに違う周波数へ押し分けます。',
 [p('m','m','m',0,4,1,3),p('n','n','n',0,4,1,1),c('sign','Combination','組み合わせ',0,1,1,0,[['plus','プラス'],['minus','マイナス']])]),
L('doppler-mach','3. The Doppler effect and the Mach cone','3. ドップラー効果とマッハ円錐',
 r"""A source that moves keeps emitting crests from new places, so the crests ahead of it bunch up and those behind spread out: an approaching siren sounds higher and a receding one lower. What the listener hears depends on the angle θ between the source’s motion and the line to the listener at the moment the sound was emitted, f′ = f/(1 − M cos θ), where M is the source speed divided by the speed of sound.

Try: Change the Mach number and drag the listener.

At M = 1 the crests ahead pile up into a single wall. Beyond it the source outruns its own sound, the crests fold into a cone of half-angle μ with sin μ = 1/M, and the listener hears nothing until the cone sweeps past with a boom, then two sounds at once, one of them backwards.""",
 r"""動く音源は新しい場所から山を出し続けるので、前方の山は詰まり、後方の山は広がります。近づくサイレンは高く、遠ざかるサイレンは低く聞こえます。聴き手に聞こえるものは、音が出された瞬間の音源の運動方向と聴き手への方向のなす角 θ で決まり、f′ = f/(1 − M cos θ) です。M は音源の速さを音速で割ったものです。

試す：マッハ数を変え、聴き手をドラッグしてください。

M = 1 では前方の山が積み重なって一枚の壁になります。それを超えると音源は自分の音を追い越し、山は sin μ = 1/M を満たす半頂角 μ の円錐に折りたたまれます。聴き手は円錐がブームとともに通り過ぎるまで何も聞かず、その後は二つの音を同時に聞き、その一方は逆再生です。""",
 [('Arrival time','到着時刻',r"t_{\rm arr}=t_e+\frac{r(t_e)}{c}"),
  ('Doppler effect','ドップラー効果',r"\frac{f'}{f}=\Big(\frac{dt_{\rm arr}}{dt_e}\Big)^{-1}=\frac{1}{1-M\cos\theta}"),
  ('Mach angle','マッハ角',r"\sin\mu=\frac1M"),
  ('Arrival of the boom','ブームの到着',r"t_{\rm boom}=\frac{x_0+|y_0|\sqrt{M^2-1}}{Mc}")],
 r'An ambulance at 25 m/s sounding 700 Hz has \(M=25/343=0.0729\): heard head-on it is \(700/(1-0.0729)=755\) Hz, and going away \(700/1.0729=652\) Hz, a drop of about two and a half semitones. Concorde at Mach 2 had a Mach angle \(\mu=30^\circ\); flying at 15 km, its boom reached a listener on the ground when it was already \(15\sqrt{M^2-1}=26\) km beyond them.',
 r'25 m/s で 700 Hz を鳴らす救急車では \(M=25/343=0.0729\) です。真正面から近づくと \(700/(1-0.0729)=755\) Hz、遠ざかると \(700/1.0729=652\) Hz に聞こえ、約 2.5 半音下がります。マッハ 2 のコンコルドのマッハ角は \(\mu=30^\circ\) でした。高度 15 km を飛ぶとき、そのブームが地上の聴き手に届いたのは、機体がすでに \(15\sqrt{M^2-1}=26\) km 先にいるときでした。',
 r'The source moves in a straight line at constant speed through still air with a uniform speed of sound, and only the timing of the crests is modeled, not their loudness. The formula uses the angle at emission: by the time the sound arrives the source has moved on, so the angle you would see is different. Real booms come from the pressure of a solid body, are shaped by temperature layers in the atmosphere, and arrive as an N-shaped double crack; and a listener who moves also hears a Doppler shift, by a different formula.',
 r'音源は、音速が一様な静止した空気の中を一定の速さで直進し、モデルにしているのは山の到着時刻だけで、大きさではありません。式は音が出たときの角度を使います。音が届く頃には音源は先へ進んでいるので、目に見える角度は違います。実際のブームは固い物体が押しのける圧力から生まれ、大気の温度の層で形を変え、N 字形の二重の破裂音として届きます。また動く聴き手にもドップラー偏移は聞こえますが、それは別の式に従います。',
 'Why does a supersonic plane’s sound arrive backwards after the boom?','なぜ超音速機の音は、ブームの後に逆再生で届くのですか？',
 r'Because the plane outruns its sound, sound emitted later can arrive earlier. The arrival time \(t_{\rm arr}(t_e)\) then has a minimum, at the emission for which \(\cos\theta=1/M\), and that minimum is the boom, where sound from a stretch of the path arrives at once. After it each arrival time has two emissions: one later than the boom emission, heard in the right order, and one earlier, for which \(dt_{\rm arr}/dt_e<0\), so the sounds of the earlier approach arrive in reverse order.',
 r'飛行機が自分の音を追い越すので、後から出た音が先に届くことがあるからです。到着時刻 \(t_{\rm arr}(t_e)\) は \(\cos\theta=1/M\) となる放出のところで最小になり、その最小がブームで、経路のある区間からの音が一度に届きます。その後は各到着時刻に二つの放出が対応します。一つはブームの放出より後のもので正しい順に聞こえ、もう一つはそれより前のもので \(dt_{\rm arr}/dt_e<0\) なので、それ以前に近づいていたときの音は逆の順に届きます。',
 [p('M','Mach number M','マッハ数 M',0,2.5,0.05,0.7),p('ox','Listener x','聴き手の x',-6,6,0.1,1.5),p('oy','Listener distance from the path','聴き手と経路の距離',0.4,3.3,0.1,1.8)])])
