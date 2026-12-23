# Addition by hand: noise-cancelling earbuds (exec'd by build.py). Lab 3 is 3D.
add_expansion('noise-cancelling','Noise-canceling earbuds','ノイズキャンセリングイヤホン',r"""Sound is a pressure wave, and two pressure waves in the same place simply add. An earbud that plays an exact upside-down copy of the noise arriving at the ear therefore leaves silence.

Everything difficult about noise canceling is in the word exact: the copy has to match in size to a few per cent and in timing to a few millionths of a second, and it has to be worked out and played in the time sound takes to travel about a centimeter.

That is why canceling works on the low drone of an engine and not on a voice or a clatter of dishes, why the microphones sit where they do, and why a poor seal in the ear ruins it. These experiments add a wave to its copy, run the feedback loop up to the point where it howls, and put the ear tip and the electronics together inside an earbud.""",r"""音は圧力の波で、同じ場所にある二つの圧力の波は単純に足し合わされます。だから、耳に届く騒音を上下逆さにした正確な写しをイヤホンが出せば、残るのは静けさです。

ノイズキャンセリングの難しさは、この「正確な」という一語にすべて詰まっています。写しは、大きさで数パーセント、時間で 100 万分の数秒以内に合っていなければならず、しかも音が約 1 センチメートル進む間に計算して出さなければなりません。

エンジンの低いうなりには効いても、話し声や食器の音には効かない理由、マイクがあの位置にある理由、耳への密閉が悪いと台無しになる理由は、すべてここにあります。ここでの実験では、波とその写しを足し合わせ、フィードバックのループを発振する寸前まで強め、イヤーピースと電子回路をイヤホンの中で組み合わせます。""",'engineering','Sine waves and phase, decibels, complex numbers for the second experiment','正弦波と位相、デシベル。二つ目の実験では複素数','S. M. Kuo and D. R. Morgan · Active noise control: a tutorial review (Proceedings of the IEEE, 1999)','https://doi.org/10.1109/5.763310',[
L('anti-noise','1. Anti-noise: how exact the copy must be','1. 逆位相の音：写しはどれだけ正確でなければならないか',
 r"""Take a pure tone as the noise and add to it a copy that has been inverted. If the copy is exactly as large and exactly in step, the sum is zero. If its size is wrong by a factor \(g\) and it is late by a time \(\tau\), so that its phase is off by \(\varphi=2\pi f\tau\), a remainder is left whose size follows from adding the two as arrows: \(\sqrt{1+g^2-2g\cos\varphi}\) times the noise.

Try: Change the size and the delay of the copy and watch how much of the noise is left.

Two things follow. Small errors matter a great deal: a 1 dB error in size alone leaves 12 per cent of the noise. And because the same delay is a larger fraction of a cycle at a higher frequency, a fixed timing error that is harmless for a low hum makes cancellation useless, and then harmful, as the pitch rises.""",
 r"""純音を騒音とし、それを反転させた写しを足します。写しの大きさがまったく同じで、時間もぴったり合っていれば、和は 0 です。大きさが \(g\) 倍にずれ、時間が \(\tau\) だけ遅れて、位相が \(\varphi=2\pi f\tau\) ずれていると、残りが生じます。その大きさは、二つを矢印として足すと分かり、騒音の \(\sqrt{1+g^2-2g\cos\varphi}\) 倍です。

試す：写しの大きさと遅れを変え、騒音がどれだけ残るかを見てください。

ここから二つのことが分かります。まず、小さな誤差が大きく効きます。大きさが 1 dB ずれるだけで、騒音の 12 % が残ります。次に、同じ遅れでも周波数が高いほど 1 周期に占める割合が大きくなるので、低いうなりには害のない一定の時間の誤差が、音が高くなるにつれて打ち消しを無意味にし、やがて有害にします。""",
 [('What is left','残る音',r"\begin{aligned}\frac{|p_{\rm left}|}{|p_{\rm noise}|}&=\bigl|1-g\,e^{-i\varphi}\bigr|\\&=\sqrt{1+g^{2}-2g\cos\varphi}\end{aligned}"),
  ('Phase error','位相のずれ',r"\varphi=2\pi f\tau"),
  ('Attenuation','減衰量',r"A=-20\log_{10}\frac{|p_{\rm left}|}{|p_{\rm noise}|}\ \mathrm{dB}")],
 r'At 200 Hz, with the copy 0.5 dB too strong (\(g=1.059\)) and 40 µs late, the phase error is \(360^\circ\times200\times40\times10^{-6}=2.9^\circ\) and 7.9 per cent of the noise is left: 22 dB removed. With the size exact, the same 40 µs leaves 25 per cent at 1 kHz, only 12 dB, and cancellation of 20 dB is possible only below about 400 Hz. In 40 µs sound travels 13.7 mm, roughly the distance from a microphone on the outside of an earbud to its speaker.',
 r'200 Hz で、写しが 0.5 dB 強すぎ（\(g=1.059\)）、40 µs 遅れていると、位相の誤差は \(360^\circ\times200\times40\times10^{-6}=2.9^\circ\) で、騒音の 7.9 % が残ります。消えるのは 22 dB です。大きさが正確でも、同じ 40 µs の遅れで 1 kHz では 25 % が残り、消えるのは 12 dB だけです。20 dB の打ち消しができるのは約 400 Hz より下に限られます。40 µs の間に音は 13.7 mm 進みます。イヤホンの外側のマイクからスピーカーまでの距離と同じくらいです。',
 r'A single steady tone is the easiest case. Real noise contains many frequencies at once and changes from moment to moment, so the earbud needs a filter that gets size and timing right at every frequency together, and it must keep adapting that filter as the fit of the earbud changes.',
 r'一定の純音は最も簡単な場合です。実際の騒音は多くの周波数を同時に含み、刻々と変化します。そのためイヤホンには、すべての周波数で同時に大きさと時間を合わせるフィルターが必要で、装着の状態が変わるたびにそのフィルターを調整し続けなければなりません。',
 'Why can noise canceling remove an engine drone but not a nearby conversation?','ノイズキャンセリングが、エンジンのうなりは消せても近くの会話は消せないのはなぜですか？',
 r'The anti-noise is always a little late, and a fixed delay is a small fraction of a cycle for a low sound but a large fraction for a high one. A 40 µs delay is under 2 degrees at 100 Hz and over 40 degrees at 3 kHz, where it cancels almost nothing.',
 r'逆位相の音はいつも少し遅れます。一定の遅れは、低い音にとっては 1 周期のわずかな部分ですが、高い音にとっては大きな部分になります。40 µs の遅れは、100 Hz では 2 度に届きませんが、3 kHz では 40 度を超え、ほとんど何も打ち消せません。',
 [p('gdb','Size error of the anti-noise (dB)','逆位相の音の大きさの誤差（dB）',-3,3,0.1,0.5),p('tau','Delay of the anti-noise (µs)','逆位相の音の遅れ（µs）',0,300,5,40),p('lf',r'Frequency: \(\log_{10}\) Hz',r'周波数：\(\log_{10}\) Hz',1.5,4,0.02,2.3)]),
L('anc-feedback','2. The feedback loop and its limit','2. フィードバックのループとその限界',
 r"""One way to make the copy is not to predict the noise at all. Put a microphone inside the ear tip, next to the speaker, and connect it so that whatever pressure it hears, the speaker pushes the opposite way, with gain \(K\). The pressure at the ear then settles at the noise divided by \(1+L\), where \(L\) is the gain once round the loop from speaker to microphone and back. A large gain gives deep quiet.

Try: Raise the gain K until the loop begins to squeal, then lower it a little.

But the trip round the loop takes time, and the speaker responds more weakly and later at high frequencies, so \(L\) turns in phase as frequency rises. At the frequency where it has turned by half a cycle the loop is no longer opposing the sound but reinforcing it. If the gain there is still above one, the earbud squeals. Short of that, there is always a band just above the quiet one where noise is made a little louder.""",
 r"""写しを作る方法の一つは、騒音をまったく予測しないことです。イヤーピースの内側、スピーカーのすぐそばにマイクを置き、マイクが聞いた圧力に対して、スピーカーが利得 \(K\) で逆向きに押すようにつなぎます。すると耳での圧力は、騒音を \(1+L\) で割った値に落ち着きます。\(L\) は、スピーカーからマイクへ、そしてまたスピーカーへとループを一周したときの利得です。利得が大きいほど深い静けさが得られます。

試す：利得 K をループが鳴り出すまで上げ、それから少し下げてください。

しかし、ループを一周するには時間がかかり、スピーカーは高い周波数ほど弱く遅く応答するので、周波数が上がるにつれて \(L\) の位相は回っていきます。位相が半周期回った周波数では、ループはもはや音に逆らわず、音を強めます。そこでの利得がまだ 1 を超えていれば、イヤホンは鳴り出します。そこまでいかなくても、静かな帯域のすぐ上には、騒音が少し大きくなる帯域が必ずあります。""",
 [('Pressure at the ear','耳での圧力',r"p_{\rm ear}=\frac{p_{\rm noise}}{1+L}"),
  ('Loop gain','ループの利得',r"L(f)=\frac{K\,e^{-i2\pi f\tau}}{1+i f/f_1}"),
  ('Half-cycle frequency','半周期ずれる周波数',r"\arg L(f_{180})=-180^\circ"),
  ('Largest stable gain','安定な最大の利得',r"K_{\max}=\sqrt{1+(f_{180}/f_1)^2}")],
 r'With \(f_1=100\) Hz, a gain of 20 dB (\(K=10\)) and a delay of 60 µs, the ear hears the noise reduced by \(20\log_{10}11=20.8\) dB at low frequency, and the canceling fades out near \(Kf_1=1\) kHz. The phase reaches \(-180^\circ\) at 4.2 kHz, where the gain could be 42 (32.5 dB) before the loop becomes unstable, a margin of 12.5 dB; the worst amplification is 2.9 dB near 3 kHz. Push the gain to 30 dB and the margin is 2.5 dB, with noise near 3.9 kHz made 13 dB louder. With a 100 µs delay the limit falls to 28 dB.',
 r'\(f_1=100\) Hz、利得 20 dB（\(K=10\)）、遅れ 60 µs のとき、低い周波数では耳に届く騒音が \(20\log_{10}11=20.8\) dB 下がり、打ち消しは \(Kf_1=1\) kHz 付近で効かなくなります。位相は 4.2 kHz で \(-180^\circ\) に達し、そこではループが不安定になるまで利得を 42（32.5 dB）まで上げられるので、余裕は 12.5 dB です。最も増える量は 3 kHz 付近の 2.9 dB です。利得を 30 dB まで上げると余裕は 2.5 dB になり、3.9 kHz 付近の騒音は 13 dB 大きくなります。遅れが 100 µs なら、限界は 28 dB に下がります。',
 r'The speaker and ear are modeled as a single roll-off and a pure delay. A real earbud has resonances of the driver and the ear canal, and its designers shape the loop with filters to trade depth against bandwidth, but the limit set by delay is the same in kind. The compensation that keeps the wanted music from being canceled along with the noise is not shown.',
 r'スピーカーと耳は、一つの減衰特性と純粋な遅れとしてモデル化しています。実際のイヤホンにはドライバーと外耳道の共振があり、設計者はフィルターでループの特性を整えて、深さと帯域幅の折り合いをつけます。それでも、遅れが決める限界の性質は同じです。聞きたい音楽が騒音と一緒に打ち消されないようにする補償は、ここでは示していません。',
 'Why can the gain of a feedback noise canceller not simply be turned up for more quiet?','フィードバック式のノイズキャンセラーの利得を、もっと静かにするために単純に上げられないのはなぜですか？',
 r'Because the loop has delay, at some frequency its output arrives half a cycle late and adds to the sound instead of opposing it. If the gain round the loop is one or more at that frequency the system oscillates. The gain must stay below that limit, and the shorter the delay the higher the limit.',
 r'ループには遅れがあるので、ある周波数では出力が半周期遅れて届き、音に逆らうのではなく音を強めます。その周波数でループを一周する利得が 1 以上なら、系は発振します。利得はその限界より低くなければならず、遅れが短いほど限界は高くなります。',
 [p('kdb','Loop gain (dB)','ループ利得（dB）',0,40,0.5,20),p('tau','Delay round the loop (µs)','ループを一周する遅れ（µs）',10,300,5,60)]),
L('earbud-attenuation','3. Inside the earbud: tip and electronics together','3. イヤホンの中：イヤーピースと電子回路の組み合わせ',
 r"""A noise-canceling earbud blocks sound three ways at once. The silicone tip seals the ear canal, which stops high-pitched sound well and low-pitched sound poorly. A microphone on the outside hears the noise a moment before it reaches the eardrum, and a filter shapes that signal into anti-noise: this is feed-forward canceling.

Try: Loosen the seal of the tip and watch the low-frequency noise come back.

A second microphone inside the tip hears what is left and drives the feedback loop of the previous experiment. The two electronic systems work only at low frequencies, exactly where the tip is weak. Their sum is strong at both ends of the range and weakest in the middle, around 1 kHz. Everything depends on the seal: a tip that leaks lets low-frequency noise straight in, and also lets the pressure made by the speaker escape, so the anti-noise no longer matches.""",
 r"""ノイズキャンセリングイヤホンは、三つの方法で同時に音を遮ります。シリコーンのイヤーピースは外耳道を密閉し、高い音はよく止めますが、低い音はあまり止めません。外側のマイクは、騒音が鼓膜に届く一瞬前にそれを聞き、フィルターがその信号を逆位相の音に整えます。これがフィードフォワード式の打ち消しです。

試す：イヤーピースの密閉をゆるめ、低い周波数の騒音が戻ってくる様子を見てください。

イヤーピースの内側にある二つ目のマイクは、残った音を聞き、前の実験のフィードバックのループを動かします。二つの電子的な仕組みが効くのは低い周波数だけで、それはちょうどイヤーピースが弱いところです。合計すると、帯域の両端で強く、中間の 1 kHz 付近で最も弱くなります。すべては密閉にかかっています。イヤーピースにすき間があると、低い周波数の騒音がそのまま入り、スピーカーが作る圧力も逃げるので、逆位相の音が合わなくなります。""",
 [('Total attenuation','全体の減衰量',r"A_{\rm total}(f)=A_{\rm tip}(f)+A_{\rm ff}(f)+A_{\rm fb}(f)"),
  ('Level at the ear','耳でのレベル',r"L_A=10\log_{10}\sum_{f}10^{\,[L(f)+w_A(f)-A_{\rm total}(f)]/10}")],
 r'With a good seal the model removes 34 dB at 100 Hz (6 dB from the tip, 28 dB from the electronics), 18 dB at 1 kHz and 21 dB at 5 kHz, where the electronics contribute nothing and slightly hurt. In aircraft-cabin noise of 84 dBA the tip alone brings the level at the eardrum to 76 dBA and the electronics take it to 63 dBA. For office voices at 69 dBA the tip gives 11 dB and the electronics another 8 dB. With the tip half unsealed the aircraft noise is reduced to 72 dBA only.',
 r'密閉が良いとき、このモデルでは 100 Hz で 34 dB（イヤーピースで 6 dB、電子回路で 28 dB）、1 kHz で 18 dB、5 kHz で 21 dB が消えます。5 kHz では電子回路は何も寄与せず、わずかに悪化させます。84 dBA の飛行機の客室の騒音では、イヤーピースだけで鼓膜でのレベルが 76 dBA になり、電子回路がそれを 63 dBA まで下げます。69 dBA のオフィスの話し声では、イヤーピースで 11 dB、電子回路でさらに 8 dB 下がります。イヤーピースの密閉が半分失われると、飛行機の騒音は 72 dBA までしか下がりません。',
 r'The earbud is a generic in-ear design with a 9 mm driver, not a particular product, and the ear is simplified to a straight canal. The attenuation curves and noise spectra are representative shapes chosen to match typical published measurements, not measurements of a device. The waves in the scene are illustrative and are not drawn to the scale of the wavelength, which at 200 Hz is 1.7 m.',
 r'イヤホンは 9 mm のドライバーをもつ一般的なインイヤー型で、特定の製品ではありません。耳はまっすぐな外耳道に単純化しています。減衰の曲線と騒音のスペクトルは、公表されている典型的な測定値に合うように選んだ代表的な形で、特定の機器の測定値ではありません。場面の中の波は説明のためのもので、波長の縮尺では描いていません。200 Hz の波長は 1.7 m あります。',
 'Why does a noise-canceling earbud perform so much worse when it does not fit the ear well?','ノイズキャンセリングイヤホンが耳に合っていないと、性能が大きく下がるのはなぜですか？',
 r'A gap lets low-frequency noise pass the tip unhindered, and lets the pressure the speaker makes leak out, which is worst at low frequencies. The anti-noise then arrives weaker than the filter expects, so the size no longer matches and the cancellation collapses just where it was doing the work.',
 r'すき間があると、低い周波数の騒音がイヤーピースを素通りし、スピーカーが作る圧力も漏れ出します。この漏れは低い周波数で最も大きくなります。すると逆位相の音は、フィルターが想定しているより弱く届き、大きさが合わなくなって、打ち消しが最も働いていた帯域で効かなくなります。',
 [c('anc','Noise canceling','ノイズキャンセリング',0,1,1,1,[['off','オフ'],['on','オン']]),p('leak','Looseness of fit (0 sealed, 1 loose)','装着のゆるさ（0 密閉、1 ゆるい）',0,1,0.05,0),c('src','Noise','騒音の種類',0,2,1,0,[['aircraft cabin','飛行機の客室'],['train','電車'],['office voices','オフィスの話し声']])])])
