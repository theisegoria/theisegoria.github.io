# Addition by hand: the violin (exec'd by build.py). Lab 2 is 3D.
add_expansion('violins','Violins: the bow, the bridge and the box','バイオリン：弓、駒、そして箱',r"""A plucked string is given one push and left to die away. A bowed string is pushed afresh in every vibration, and so can sing for as long as the bow lasts.

The bow does this without any timing of its own: its hair grips the string and drags it aside until the string tears loose and springs back, and the string itself decides when.

The motion that results is not the gentle arc the eye sees but a sharp corner chasing round the string hundreds of times a second. That corner jolts the bridge, the bridge rocks on the thin wooden top, and the box beneath, with its own preferred frequencies, turns the jolts into sound. These experiments follow the corner, bow a violin too hard and too lightly, and listen through the body.""",r"""はじいた弦は、一度押されるだけで、あとは消えていきます。弓で弾く弦は、振動のたびに新しく押されるので、弓が続く限り、鳴り続けられます。

弓は、自分ではタイミングを取らずに、これを行います。弓の毛は弦をつかみ、弦が引きはがされて跳ね戻るまで、横に引きずります。いつ離れるかは、弦自身が決めます。

その結果として生じる運動は、目に見える緩やかな弧ではなく、毎秒数百回、弦の上を駆け回る鋭い角です。その角が駒を揺さぶり、駒は薄い木の表板の上で揺れ、その下にある、自分の好む周波数を持つ箱が、その揺れを音に変えます。ここでの実験では、角を追い、バイオリンを強すぎる圧力と弱すぎる圧力で弾き、ボディを通して聞きます。""",'engineering','Waves on a string, friction, resonance','弦を伝わる波、摩擦、共鳴','J. C. Schelleng · The bowed string and the player (Journal of the Acoustical Society of America, 1973)','https://doi.org/10.1121/1.1913322',[
L('helmholtz-motion','1. The corner on the string','1. 弦の上の角',
 r"""In 1860 Helmholtz looked at a bowed string through a vibrating microscope and found that it moves in a way nobody had guessed. At any instant the string is two straight lines meeting at a corner.

Try: Move the corner through one vibration and watch the string under the bow switch from sticking to slipping.

The corner travels along the string at the speed of waves on it, reflects at the nut, comes back, reflects at the bridge, and so goes round once in each period, tracing a lens-shaped outline made of two parabolas. That outline is all the eye can follow.

The bow fits into this as a clutch. While the corner is away toward the nut, the piece of string under the bow moves steadily with the hair, stuck to it by friction. When the corner arrives and passes under the bow, the string’s velocity there reverses abruptly, the grip of the rosin is broken, and the string slides back against the hair until the corner returns from the bridge and it is caught again. The slip lasts the fraction of the period that the bow’s distance from the bridge is of the string’s length.""",
 r"""1860 年、ヘルムホルツは、振動する顕微鏡で弓で弾いた弦を観察し、誰も予想しなかった動き方をしていることを見つけました。どの瞬間にも、弦は、一つの角で交わる 2 本の直線です。

試す：角を 1 回の振動分だけ動かして、弓の下の弦が張り付きから滑りに変わるのを見てください。

角は、弦を伝わる波の速さで進み、ナットで反射して戻り、駒で反射します。こうして、1 周期に 1 回、二つの放物線でできたレンズ形の輪郭をたどって一周します。目で追えるのは、その輪郭だけです。

弓は、ここにクラッチとして加わります。角がナットのほうへ離れている間、弓の下にある弦の部分は、摩擦で毛に張り付いて、毛と一緒に一定の速さで動きます。角が到着して弓の下を通ると、そこでの弦の速度が急に反転し、松やにのグリップが外れ、弦は毛に逆らって滑り戻ります。角が駒から戻ってくると、弦は再びつかまれます。滑っている時間は、周期のうち、駒から弓までの距離が弦の長さに占める割合に等しくなります。""",
 [('Width of the outline','輪郭の振れ幅',r"y_{\max}=\frac{v_b}{8f\beta}"),
  ('Speed of the slip','滑る速さ',r"v_{\rm slip}=-v_b\,\frac{1-\beta}{\beta}"),
  ('Force on the bridge','駒にかかる力',r"F_{\rm bridge}=\pm\frac{Zv_b}{\beta},\quad Z=\sqrt{T\mu}")],
 r'An A string 325 mm long sounds 440 Hz, so the corner travels at \(2\times0.325\times440=286\) m/s. Bowed at 30 cm/s a tenth of the way from the bridge, the string sticks for nine tenths of each period and slips back at \(30\times0.9/0.1=270\) cm/s. Its middle swings \(0.30/(8\times440\times0.1)=0.85\) mm each way. With a tension of 54 N the string’s wave resistance is 0.19 kg/s, and the push on the bridge swings by \(0.19\times0.30/0.1=0.57\) N.',
 r'長さ 325 mm の A 線は 440 Hz で鳴るので、角は \(2\times0.325\times440=286\) m/s で進みます。駒から 10 分の 1 の位置を毎秒 30 cm で弾くと、弦は 1 周期の 10 分の 9 の間張り付き、毎秒 \(30\times0.9/0.1=270\) cm で滑り戻ります。中央は、片側に \(0.30/(8\times440\times0.1)=0.85\) mm 振れます。張力が 54 N のとき、弦の波動抵抗は 0.19 kg/s で、駒を押す力は \(0.19\times0.30/0.1=0.57\) N 振れます。',
 r'This is the ideal Helmholtz motion of a perfectly flexible string with a bow of no width. In a real string the corner is rounded by stiffness and by losses at the ends, and the more the bow presses the sharper it becomes, which is how bow force brightens the tone. Small ripples caused by waves trapped between bow and bridge are left out.',
 r'これは、幅のない弓で弾いた、完全に柔軟な弦の理想的なヘルムホルツ運動です。実際の弦では、剛性と両端での損失のために、角は丸くなります。弓を強く押すほど角は鋭くなり、弓の圧力が音色を明るくするのはこのためです。弓と駒の間に閉じ込められた波による小さなさざ波は、省いています。',
 r'A violinist bows twice as fast without changing anything else. What happens to the loudness and to the pitch?',r'バイオリニストが、ほかを何も変えずに、弓を 2 倍の速さで動かします。音の大きさと高さはどうなりますか。',
 r'The swing of the string and the force on the bridge both double, so the note is louder. The pitch is unchanged: the corner still travels at the speed of waves on the string and takes the same time to go round.',
 r'弦の振れ幅も、駒にかかる力も 2 倍になるので、音は大きくなります。高さは変わりません。角は、弦を伝わる波の速さで進み、一周にかかる時間は同じだからです。',
 [p('ph','Position of the corner (% of a vibration)','角の位置（1 回の振動に対する %）',0,98,2,30),p('beta','Bow from the bridge (% of the string)','駒から弓までの距離（弦の長さに対する %）',4,30,1,12),p('vb','Bow speed (cm/s)','弓の速さ（cm/s）',5,100,5,30)]),
L('violin-bowing','2. Bowing: too hard, too light','2. 弓の圧力：強すぎる、弱すぎる',
 r"""The stick-slip cycle only keeps time if the bow presses within limits. Friction must be strong enough to hold the string through the whole sticking part of the cycle, against a restoring force that grows as the string is dragged aside; press too lightly and the string breaks away early, slips more than once per period, and gives a thin, glassy sound with little fundamental.

Try: Press the bow too lightly and then too hard, and see how the limits change with its distance from the bridge.

But the arriving corner must also be able to break the grip. Press too hard and the string stays stuck when the corner comes, the motion loses its period and the note collapses into a rasp.

Schelleng worked out both limits. The upper one falls as one over the bow’s distance from the bridge and the lower one as one over its square, so on logarithmic scales they are two straight lines that meet near the bridge and open out toward the fingerboard. Both rise in proportion to bow speed.""",
 r"""張り付きと滑りの周期が正しく保たれるのは、弓の圧力が限界の内側にあるときだけです。摩擦は、弦が横に引きずられるにつれて大きくなる復元力に逆らって、張り付きの間ずっと弦を保持できるほど強くなければなりません。圧力が弱すぎると、弦は早く離れ、1 周期に 2 回以上滑り、基音の少ない、細くガラスのような音になります。

試す：弓の圧力を弱すぎる値と強すぎる値にしてください。駒からの距離を変えると、二つの限界がどう変わるかも見てください。

一方で、到着した角が、グリップを外せなければなりません。圧力が強すぎると、角が来ても弦は張り付いたままで、運動は周期を失い、音はきしむような雑音になります。

シェレングは、この両方の限界を導きました。上の限界は、駒から弓までの距離に反比例し、下の限界は、その 2 乗に反比例します。そのため、両対数の目盛りでは 2 本の直線になり、駒の近くで交わり、指板に向かって開きます。どちらも、弓の速さに比例して上がります。""",
 [('Upper limit','上の限界',r"F_{\max}=\frac{2Zv_b}{\beta\,(\mu_s-\mu_d)}"),
  ('Lower limit','下の限界',r"F_{\min}=\frac{Z^{2}v_b}{2R\,\beta^{2}(\mu_s-\mu_d)}")],
 r'On the A string at 30 cm/s, with rosin giving a difference of 0.5 between sticking and sliding friction and a bridge resistance of 15 kg/s, a bow a tenth of the way along needs between 0.07 N and 2.3 N, a range of thirty to one. At a twenty-fifth of the way, 13 mm from the bridge, the limits are 0.45 N and 5.7 N, a range of thirteen. They would meet where \(\beta=Z/4R=0.3\) per cent, closer than a bow can play.',
 r'A 線で毎秒 30 cm、松やにによる静止摩擦と動摩擦の係数の差が 0.5、駒の抵抗が 15 kg/s のとき、弦の 10 分の 1 の位置にある弓は、0.07 N から 2.3 N の間の圧力を必要とします。30 対 1 の幅です。25 分の 1、つまり駒から 13 mm の位置では、限界は 0.45 N と 5.7 N で、幅は 13 倍です。二つの限界は \(\beta=Z/4R=0.3\) % で交わりますが、これは弓で弾けるより近い位置です。',
 r'The violin is a generic full-size instrument drawn to scale with a flat top and back; real plates are arched. The two limits are Schelleng’s formulas with one friction difference and one bridge resistance for all strings and frequencies, so they give the shape of the playable region, not its exact edges. Tilting the bow, which changes how much hair touches the string, is not modeled.',
 r'バイオリンは、一般的なフルサイズの楽器を、表板と裏板を平らにして、縮尺どおりに描いたものです。実際の板は、膨らみを持っています。二つの限界は、シェレングの式に、すべての弦と周波数で一つの摩擦係数の差と一つの駒の抵抗を使ったものです。そのため、弾ける範囲の形は示しますが、正確な境界は示しません。弦に触れる毛の量を変える弓の傾きは、扱っていません。',
 r'To play loudly, violinists move the bow toward the bridge and press harder. Why do they need to do both?',r'大きな音を出すために、バイオリニストは弓を駒に近づけ、より強く押します。なぜ、両方が必要なのですか。',
 r'Moving toward the bridge raises the force on the bridge for the same bow speed, which is what makes the note louder. But both limits of bow force rise as the bow nears the bridge, the lower one fastest, so the pressure that worked further out is now too light and must be increased to stay inside the wedge.',
 r'駒に近づけると、同じ弓の速さでも駒にかかる力が大きくなり、音が大きくなります。しかし、弓が駒に近づくと、弓の圧力の両方の限界が上がり、下の限界が最も速く上がります。そのため、遠い位置で使えた圧力では弱すぎ、くさび形の範囲にとどまるには、圧力を上げなければなりません。',
 [p('beta','Bow from the bridge (% of the string)','駒から弓までの距離（弦の長さに対する %）',2,30,1,10),p('F','Bow force (N)','弓の圧力（N）',0.02,10,0.01,0.5),p('vb','Bow speed (cm/s)','弓の速さ（cm/s）',5,100,5,30),c('s','String','弦',0,3,1,2,[['G','G 線'],['D','D 線'],['A','A 線'],['E','E 線']])]),
L('body-modes','3. What the body adds','3. ボディが加えるもの',
 r"""A string is far too thin to push much air, so on its own it is almost silent. The bridge passes its sideways jolts to the top plate as a rocking motion, and the plates, with the air they enclose, do the radiating.

Try: Step through the notes and watch each harmonic grow or shrink as it meets a resonance of the body.

But a box is not an even-handed loudspeaker. It has resonances, frequencies at which it moves readily, and between them it responds weakly. Lowest is the air resonance, in which air pumps in and out of the f-holes against the springiness of the air inside, as in a bottle blown across its mouth.

Next come two strong resonances of the whole body, and above them a crowd of plate resonances. Near 2.5 kHz the bridge itself rocks on its narrow waist, lifting a broad band of frequencies to which the ear is most sensitive. The string supplies harmonics falling off as one over their number; the body weights each by its response at that frequency. The result is the instrument’s voice.""",
 r"""弦は、多くの空気を押すには細すぎるので、それだけではほとんど無音です。駒は、弦の横への揺れを、揺動として表板に伝えます。音を放射するのは、板と、板が囲む空気です。

試す：音を順に変えて、それぞれの倍音がボディの共鳴に重なって強くなったり弱くなったりするのを見てください。

しかし、箱は、公平なスピーカーではありません。箱には共鳴、つまり動きやすい周波数があり、その間では応答が弱くなります。最も低いのは空気の共鳴です。口に息を吹きかけた瓶のように、空気が、中の空気の弾力に逆らって、f 字孔を出入りします。

その次に、ボディ全体の二つの強い共鳴があり、その上には、多くの板の共鳴が並びます。2.5 kHz 付近では、駒そのものが細い腰の部分で揺れ、耳が最も敏感な幅広い帯域を持ち上げます。弦は、番号に反比例して弱くなる倍音を与えます。ボディは、その周波数での応答で、それぞれに重みを付けます。その結果が、楽器の声です。""",
 [('Air resonance','空気の共鳴',r"f_{\rm air}=\frac{c}{2\pi}\sqrt{\frac{A}{V\,\ell_{\rm eff}}}"),
  ('Harmonics after the body','ボディを通った倍音',r"a_n\propto\frac{1}{n}\,\big|H(nf_0)\big|")],
 r'Two f-holes with a combined area of 12 cm², opening from 2.0 liters of air through an effective neck of 22 mm, resonate at \((343/2\pi)\sqrt{0.0012/(0.002\times0.022)}=285\) Hz, close to the open D string. The open G string, at 196 Hz, lies below every resonance, so its fundamental is weak: the fourth harmonic, at 784 Hz, is the strongest, and the fundamental is 72 per cent of it despite being four times stronger in the string.',
 r'合計の面積が 12 cm² の二つの f 字孔が、2.0 リットルの空気から、実効的な首の長さ 22 mm を通して開いているとき、共鳴は \((343/2\pi)\sqrt{0.0012/(0.002\times0.022)}=285\) Hz で、開放の D 線に近い値です。196 Hz の開放 G 線は、すべての共鳴より下にあるので、基音は弱くなります。最も強いのは 784 Hz の第 4 倍音で、基音は、弦の中では 4 倍強いにもかかわらず、その 72 % です。',
 r'The response curve is a schematic sum of seven resonances with frequencies and widths typical of a good violin, not a measurement of any instrument. It ignores the direction in which sound is radiated, which changes with frequency, and the interaction between string and body that produces a wolf note. The air resonance uses the simple bottle formula with one effective neck length.',
 r'応答の曲線は、良いバイオリンに典型的な周波数と幅を持つ 7 つの共鳴を足し合わせた模式的なもので、特定の楽器の測定値ではありません。周波数によって変わる音の放射の向きや、ウルフ音を生む弦とボディの相互作用は、無視しています。空気の共鳴は、一つの実効的な首の長さを使った、単純な瓶の式で求めています。',
 r'A viola is tuned a fifth below a violin but is only about a seventh longer. What does that do to its lowest notes?',r'ビオラは、バイオリンより 5 度低く調弦されますが、長さは約 7 分の 1 しか大きくありません。これは、最も低い音にどう影響しますか。',
 r'To keep the same match between strings and body, every dimension would have to grow by half. It grows much less, so its resonances are too high for its tuning, and the fundamentals of its lower strings fall well below them. That is the source of the viola’s darker, more veiled sound.',
 r'弦とボディの関係を同じに保つには、すべての寸法を 1.5 倍にしなければなりません。実際にはずっと小さいので、共鳴は調弦に対して高すぎ、低い弦の基音は、共鳴よりかなり下になります。これが、ビオラの暗く、くぐもった音の由来です。',
 [p('note','Note (semitones above open G)','音（開放 G 線からの半音数）',0,36,1,0),p('area','Area of the f-holes (cm²)','f 字孔の面積（cm²）',6,20,0.5,12),p('vol','Volume of air inside (liters)','中の空気の体積（リットル）',1.5,2.6,0.05,2)])])
