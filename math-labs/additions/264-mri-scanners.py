# Addition by hand: MRI scanners (exec'd by build.py). All three labs are 3D.
add_expansion('mri-scanners','MRI scanners: pictures from spinning protons','MRI：回る陽子がつくる画像',r'An MRI scanner makes no shadow and uses no X-rays: it tips the magnetization of the body’s own protons with a radio pulse and listens as they turn. The first experiment opens the machine and follows one box of tissue after a pulse, the second shows how gradients turn position into frequency and a picture into lines of k-space, and the third lets two timings decide which tissue is bright.',r'MRI スキャナーは影をつくらず、X 線も使いません。体の中にもともとある陽子の磁化を電波のパルスで倒し、回る陽子が出す信号を聞き取ります。1 つ目の実験では装置を開き、パルスのあとの小さな箱 1 つ分の組織を追います。2 つ目では、傾斜磁場が位置を周波数に、画像を k 空間の線に変える様子を見ます。3 つ目では、2 つの時間の選び方で、どの組織が明るくなるかを決めます。','engineering',r'rotation and vectors, exponential decay, the Fourier transform',r'回転とベクトル、指数関数的な減衰、フーリエ変換','Joseph P. Hornak · The Basics of MRI (Rochester Institute of Technology)','https://www.cis.rit.edu/htbooks/mri/',[
L('mri-spins','1. Tip the spins','1. スピンを倒す',
 r"""A proton behaves like a tiny spinning magnet. In a strong field slightly more protons line up with the field than against it, and the surplus gives every cubic millimeter of tissue a small magnetization \(\mathbf M\) along the field. An MRI scanner tips that magnetization over with a radio pulse and listens while it turns.

Try: Look into the cutaway, then press Send a pulse and follow the gold arrow.

Most of the machine is a cold magnet. Kilometers of niobium-titanium wire, wound into coils, sit in liquid helium at about 4 K, where the wire has no resistance; once started, the current runs on by itself. Six coils make a field of 1.5 or 3 T that is even throughout the head, and two larger ones, wound the other way, keep it from spreading through the building. Inside them lie the gradient coil, which is what knocks so loudly during a scan, and the radio coil next to the patient.

Out of line with the field, the magnetization turns about it like a leaning top, at the Larmor frequency \(f_0=\bar\gamma B_0\), 63.9 MHz at 1.5 T. A pulse at that frequency, and only at that frequency, tips it further with every turn. When the pulse ends, the part across the field sweeps past the receiver coil and induces a voltage: that is the whole signal.

Then two clocks run at once. Neighboring protons feel slightly different fields, lose step with one another, and the part across the field dies away with the time constant \(T_2\). More slowly, they hand their energy to the surroundings and the part along the field climbs back with \(T_1\). In white matter at 1.5 T these are about 72 and 680 ms.""",
 r"""陽子は、回転する小さな磁石のようにふるまいます。強い磁場の中では、磁場と同じ向きの陽子が逆向きの陽子よりわずかに多くなり、その余りが、組織の 1 立方ミリメートルごとに、磁場に沿った小さな磁化 \(\mathbf M\) を生みます。MRI スキャナーは、この磁化を電波のパルスで倒し、回っている間に耳を澄ませます。

試す：断面模型の中をのぞき、次に「パルスを送る」を押して金色の矢印を追ってください。

装置の大部分は冷たい磁石です。何 km ものニオブチタンの線を巻いたコイルが約 4 K の液体ヘリウムに浸かっていて、そこでは線に電気抵抗がありません。いったん流し始めた電流は、ひとりでに流れ続けます。6 個のコイルが、頭部全体で一様な 1.5 または 3 T の磁場をつくり、逆向きに巻いた 2 個の大きなコイルが、磁場が建物の中へ広がるのを防ぎます。その内側に、撮影中に大きな音を立てる傾斜磁場コイルと、患者のすぐそばの電波のコイルがあります。

磁場の向きからずれた磁化は、傾いたこまのように磁場のまわりを回ります。その速さがラーモア周波数 \(f_0=\bar\gamma B_0\) で、1.5 T では 63.9 MHz です。この周波数のパルスだけが、1 回転ごとに磁化をさらに倒していきます。パルスが終わると、磁場に垂直な成分が受信コイルのそばを通り過ぎ、電圧を誘導します。それが信号のすべてです。

そこから 2 つの時計が同時に動きます。隣り合う陽子はわずかに違う磁場を感じて足並みを乱し、磁場に垂直な成分は時定数 \(T_2\) で消えていきます。それよりゆっくりと、陽子はまわりにエネルギーを渡し、磁場に沿った成分が \(T_1\) で戻ります。1.5 T の白質では、それぞれ約 72 ms と 680 ms です。""",
 [('Larmor frequency','ラーモア周波数',r"f_0=\bar\gamma B_0,\quad\bar\gamma=42.58\ \mathrm{MHz/T}"),
  ('Surplus of aligned protons','そろう陽子の余り',r"P=\tanh\frac{hf_0}{2k_{\rm B}T}\approx\frac{hf_0}{2k_{\rm B}T}"),
  ('Along the field','磁場に沿った成分',r"M_z=1-(1-\cos\alpha)\,e^{-t/T_1}"),
  ('Across the field','磁場に垂直な成分',r"M_{xy}=\sin\alpha\;e^{-t/T_2}")],
 r'At 1.5 T the frequency is \(42.58\times1.5=63.9\) MHz. At body temperature, 310 K, the surplus is \(hf_0/2k_{\rm B}T=4.9\times10^{-6}\), five protons in a million. White matter with \(T_1=681\) ms and \(T_2=72\) ms, 60 ms after a \(90^\circ\) pulse, has \(M_{xy}=e^{-60/72}=0.43\) and \(M_z=1-e^{-60/681}=0.08\): the signal is more than half gone while hardly a twelfth of the recovery is done.',
 r'1.5 T での周波数は \(42.58\times1.5=63.9\) MHz です。体温 310 K での余りは \(hf_0/2k_{\rm B}T=4.9\times10^{-6}\)、100 万個あたり 5 個です。\(T_1=681\) ms、\(T_2=72\) ms の白質では、\(90^\circ\) パルスの 60 ms 後に \(M_{xy}=e^{-60/72}=0.43\)、\(M_z=1-e^{-60/681}=0.08\) です。信号は半分以上消えたのに、回復はまだ 12 分の 1 ほどしか進んでいません。',
 r'Relaxation times are averages with a wide spread between studies: \(T_1\) of gray and white matter follows a published fit in healthy volunteers, and the \(T_2\) values are held the same at every field although they fall a little in stronger ones. After a plain pulse the signal really dies faster than \(T_2\), with \(T_2^*\), because the magnet itself is not perfectly even; a second, \(180^\circ\) pulse undoes that part and gives the spin echo used in experiment 3.',
 r'緩和時間は平均の値で、研究によって大きくばらつきます。灰白質と白質の \(T_1\) は、健康な人で測定した公表の近似式によります。\(T_2\) は強い磁場で少し短くなりますが、ここではどの磁場でも同じ値にしています。単純なパルスのあとの信号は、磁石自体が完全には一様でないため、実際には \(T_2\) より速く、\(T_2^*\) で消えます。2 つ目の \(180^\circ\) パルスはその分を打ち消し、実験 3 で使うスピンエコーを生みます。',
 'Why does the signal vanish long before the magnetization is back in line with the field?','磁化が磁場の向きに戻るよりずっと前に信号が消えるのはなぜですか？',
 r'The coil hears only the part of the magnetization that turns across the field, and that part needs the protons to stay in step. Losing step takes no exchange of energy with the surroundings, so it is quick (\(T_2\)); returning to the field direction does need one, so it is slow (\(T_1\)). Always \(T_2\le2T_1\), and in tissue \(T_2\) is far shorter.',
 r'コイルに聞こえるのは、磁場に垂直に回る成分だけで、それには陽子の足並みがそろっている必要があります。足並みが乱れるのに、まわりとのエネルギーのやりとりは要らないので速く進みます（\(T_2\)）。磁場の向きに戻るにはそれが要るので遅くなります（\(T_1\)）。つねに \(T_2\le2T_1\) で、組織では \(T_2\) のほうがずっと短くなります。',
 [c('view','View','表示',0,1,1,0,[['Scanner','スキャナー'],['One box of tissue','組織の箱 1 つ']]),c('tis','Tissue','組織',0,3,1,0,[['White matter','白質'],['Gray matter','灰白質'],['CSF','髄液'],['Fat','脂肪']]),p('a',r'Flip angle \(\alpha\) (degrees)',r'倒す角度 \(\alpha\)（度）',5,180,5,90),p('t',r'Time after the pulse \(t\) (ms)',r'パルス後の時間 \(t\)（ms）',0,8000,5,20),p('B',r'Field \(B_0\) (T)',r'磁場 \(B_0\)（T）',0.5,7,0.5,1.5)]),
L('mri-gradients','2. Writing a picture in frequencies','2. 周波数で画像を書く',
 r"""The coil hears the whole head at once. To tell one place from another, the scanner makes the field uneven on purpose: a gradient coil adds a little field that grows steadily along the body, so that the resonance frequency becomes a ruler. A radio pulse containing only a narrow band of frequencies then tips the protons in one thin slab and leaves the rest alone.

Try: Drag the gold ball along the body, then press Read the lines and watch the face of the cut.

Within the slab the same trick is used twice more. While the signal is read, a second gradient makes protons on one side turn faster than those on the other. After a time \(t\) the arrows across the slab are wound into a corkscrew with \(k=\bar\gamma Gt\) turns per meter, and the coil receives the sum of all of them: large if the tissue has a pattern of just that spacing, small if it does not. As \(k\) grows, the pen moves along a horizontal line and samples one spatial frequency after another.

A short kick from the third gradient before each reading moves the pen up or down, so every pulse gives one more line of k-space. When the plane is full, an inverse Fourier transform turns it into the picture. Nothing in k-space is a place: each point is a pattern of stripes that covers the whole slab.

That is why the order of reading matters. Lines near the center hold the broad stripes, and with them nearly all the light and shade; lines far out hold the fine stripes that make edges sharp. A scanner that must be quick reads the center when the contrast is right and may leave some of the rest to be computed.""",
 r"""コイルには頭部全体の信号が一度に聞こえます。場所を区別するために、スキャナーは磁場をわざと不均一にします。傾斜磁場コイルが、体に沿って一定の割合で増える小さな磁場を加えるので、共鳴周波数がものさしになります。そこへ狭い範囲の周波数だけを含む電波のパルスを送ると、薄い 1 枚の断面の陽子だけが倒れ、残りはそのままです。

試す：金色の球を体に沿ってドラッグし、次に「線を読み取る」を押して切り口を見てください。

断面の中では、同じ工夫をあと 2 回使います。信号を読み取る間、2 つ目の傾斜磁場が、一方の側の陽子を他方より速く回します。時間 \(t\) がたつと、断面に並ぶ矢印は 1 m あたり \(k=\bar\gamma Gt\) 回転のらせんに巻かれ、コイルはその合計を受け取ります。組織にちょうどその間隔の模様があれば大きく、なければ小さくなります。\(k\) が増えるにつれて、ペンは横の線に沿って動き、空間周波数を次々に測ります。

読み取りの前に、3 つ目の傾斜磁場を短くかけると、ペンが上下に動きます。そのためパルス 1 回ごとに k 空間の線が 1 本増えます。平面が埋まると、逆フーリエ変換で画像になります。k 空間の点は場所ではありません。1 点 1 点が、断面全体を覆う縞模様を表します。

そのため、読み取る順番が大切です。中央付近の線は幅の広い縞を担い、明暗のほとんどを決めます。遠い線は、輪郭を鋭くする細かい縞を担います。急ぐスキャナーは、コントラストがちょうどよい時に中央を読み、残りの一部は計算で補うこともあります。""",
 [('Slab position','断面の位置',r"\Delta f=\bar\gamma\,G_z\,z"),
  ('Slab thickness','断面の厚さ',r"\Delta z=\frac{\mathrm{BW}}{\bar\gamma\,G_z}"),
  ('Position of the pen','ペンの位置',r"k(t)=\bar\gamma\int_0^t G\,dt'"),
  ('The signal is a transform','信号は変換である',r"\begin{aligned}S(k_x,k_y)&=\iint M_{xy}(x,y)\\&\quad\times e^{-2\pi i(k_xx+k_yy)}\,dx\,dy\end{aligned}"),
  ('Field of view and detail','視野と細かさ',r"\begin{aligned}\mathrm{FOV}&=\frac{1}{\Delta k}\\\Delta x&=\frac{1}{2k_{\max}}\end{aligned}")],
 r'A gradient of 10 mT/m changes the frequency by \(42.58\times10=426\) kHz per meter, 0.426 kHz per millimeter. To tip a slab 20 mm from the center the pulse is shifted by \(0.426\times20=8.5\) kHz, and with a bandwidth of 2 kHz the slab is \(2/0.426=4.7\) mm thick. A picture 240 mm wide with 128 elements needs lines \(\Delta k=1/0.24=4.17\) per meter apart out to \(k_{\max}=267\) per meter, which gives \(240/128=1.88\) mm. With one line every 500 ms the reading takes 64 s.',
 r'10 mT/m の傾斜磁場では、周波数が 1 m あたり \(42.58\times10=426\) kHz、1 mm あたり 0.426 kHz 変わります。中心から 20 mm の断面を倒すには、パルスの周波数を \(0.426\times20=8.5\) kHz ずらします。帯域幅が 2 kHz なら、断面の厚さは \(2/0.426=4.7\) mm です。幅 240 mm で 128 画素の画像には、間隔 \(\Delta k=1/0.24=4.17\)（1 m あたり）の線が \(k_{\max}=267\)（1 m あたり）まで必要で、1 画素は \(240/128=1.88\) mm です。500 ms に 1 本ずつ読むと 64 秒かかります。',
 r'The slab is drawn with perfectly sharp faces; a real pulse has a finite length and tips a slab with rounded edges. The data are free of noise, and the change of the signal while a line is read is ignored. The picture uses the \(T_2\)-weighted brightness of experiment 3 whatever the readout says about \(T_R\). Most clinical scans read many lines after each pulse and use several receiver coils at once, and so are much faster.',
 r'断面は完全に鋭い面で描いています。実際のパルスは長さが有限なので、縁が丸みを帯びた断面を倒します。データに雑音はなく、1 本の線を読む間の信号の変化は無視しています。表示の \(T_R\) にかかわらず、画像には実験 3 の \(T_2\) 強調の明るさを使っています。臨床の撮影の多くは、パルス 1 回で何本もの線を読み、複数の受信コイルを同時に使うので、ずっと速くなります。',
 'Half of the lines of k-space are lost. Why is no half of the picture missing?','k 空間の線を半分失っても、画像の半分が欠けないのはなぜですか？',
 r'Each line is measured with the whole slab ringing, so each holds information about every point. Losing lines removes stripe patterns, not places: without the outer lines the entire picture is blurred, without the central ones the entire picture loses its light and shade.',
 r'どの線も、断面全体が鳴っている状態で測るので、すべての点の情報を含みます。線を失うと、場所ではなく縞模様が失われます。外側の線がなければ画像全体がぼけ、中央の線がなければ画像全体の明暗が失われます。',
 [p('z',r'Slab position \(z\) (mm)',r'断面の位置 \(z\)（mm）',-60,85,1,22),p('G',r'Gradient \(G_z\) (mT/m)',r'傾斜磁場 \(G_z\)（mT/m）',5,30,1,10),p('bw','Pulse bandwidth (kHz)','パルスの帯域幅（kHz）',0.5,4,0.1,2),p('n','Lines read','読んだ線の数',1,128,1,128),c('ord','Order of the lines','線の順番',0,2,1,0,[['Center first','中央から'],['Edges first','外側から'],['Top to bottom','上から下へ']])]),
L('mri-contrast','3. Choosing what is bright','3. 何を明るくするかを選ぶ',
 r"""In a CT picture bone is white because bone stops X-rays, and that is the end of it. In MRI the operator chooses. The same slice of the same head can show fluid black or white, depending on two waiting times: \(T_R\), from one pulse to the next, and \(T_E\), from the pulse to the reading of its echo.

Try: Press T1, T2 and FLAIR in turn and watch the fluid and the patch of edema, then drag the two gold points.

The first time tests recovery. If the next pulse comes after 500 ms, fat has recovered almost three quarters of its magnetization, white matter about half, gray matter somewhat less, and the fluid round the brain only a tenth. That order becomes the picture: fat bright, fluid dark. With a \(T_R\) of several seconds nearly everything has recovered and this difference fades.

The second time tests staying power. Protons in free water tumble so fast that the small fields of their neighbors average out, and their signal lasts for a second or two; in tissue, where water is held by large molecules, it is gone in a tenth of that. Read late, and only water is still bright. Swelling, inflammation and many tumors hold extra water, so they light up in a \(T_2\)-weighted picture.

But fluid lights up too and can hide a bright patch beside it. FLAIR removes it with an extra \(180^\circ\) pulse that turns everything upside down first. The magnetization of the fluid, climbing back slowly, crosses zero after about two and a half seconds; a reading taken just then hears nothing from it, while the edema, long since recovered, stays bright.""",
 r"""CT の画像で骨が白いのは、骨が X 線を止めるからで、それ以外にはなりません。MRI では操作する人が選びます。同じ頭部の同じ断面でも、2 つの待ち時間しだいで、液体が黒くも白くもなります。1 つはパルスから次のパルスまでの \(T_R\)、もう 1 つはパルスからエコーを読み取るまでの \(T_E\) です。

試す：「T1」「T2」「FLAIR」を順に押して液体と浮腫の部分を見て、次に 2 つの金色の点をドラッグしてください。

1 つ目の時間は回復を試します。次のパルスが 500 ms 後に来ると、脂肪は磁化の 4 分の 3 近くを、白質は約半分を回復し、灰白質はそれより少し少なく、脳のまわりの液体は 10 分の 1 ほどです。この順番がそのまま画像になり、脂肪は明るく、液体は暗く写ります。\(T_R\) が数秒なら、ほとんどすべてが回復し、この差は薄れます。

2 つ目の時間は持続を試します。自由な水の陽子は非常に速く向きを変えるので、隣がつくる小さな磁場が平均されて消え、信号は 1、2 秒続きます。水が大きな分子につなぎとめられている組織では、その 10 分の 1 ほどで消えます。遅く読むと、まだ明るいのは水だけです。腫れや炎症、多くの腫瘍は余分な水を含むので、\(T_2\) 強調画像で明るく浮かび上がります。

ところが液体も明るくなるので、そばの明るい部分を隠すことがあります。FLAIR は、最初に \(180^\circ\) パルスを加えてすべてを上下逆さまにすることで、これを取り除きます。ゆっくり戻る液体の磁化は、約 2.5 秒後に 0 を通ります。ちょうどその時に読めば、液体からは何も聞こえず、とうに回復した浮腫は明るいままです。""",
 [('Spin echo','スピンエコー',r"S=\rho\,\bigl(1-e^{-T_R/T_1}\bigr)\,e^{-T_E/T_2}"),
  ('After an inversion','反転のあと',r"\begin{aligned}S&=\rho\,\bigl|1-2e^{-T_I/T_1}+e^{-T_R/T_1}\bigr|\\&\quad\times e^{-T_E/T_2}\end{aligned}"),
  ('Silencing one tissue','1 つの組織を消す',r"T_I=T_1\ln\frac{2}{1+e^{-T_R/T_1}}")],
 r'At 1.5 T with \(T_R=500\) and \(T_E=14\) ms, white matter (\(\rho=0.63\), \(T_1=681\), \(T_2=72\) ms) gives \(0.63\times0.520\times0.823=0.270\), gray matter (0.71, 998, 95) gives \(0.71\times0.394\times0.863=0.241\), and CSF (1, 4300, 2000) gives \(0.110\times0.993=0.109\). With \(T_R=4000\) and \(T_E=90\) ms the same three give 0.180, 0.270 and 0.579: the order is reversed. For FLAIR with \(T_R=9000\) ms, CSF is silent at \(T_I=4300\ln(2/1.123)=2481\) ms.',
 r'1.5 T で \(T_R=500\)、\(T_E=14\) ms のとき、白質（\(\rho=0.63\)、\(T_1=681\)、\(T_2=72\) ms）は \(0.63\times0.520\times0.823=0.270\)、灰白質（0.71、998、95）は \(0.71\times0.394\times0.863=0.241\)、髄液（1、4300、2000）は \(0.110\times0.993=0.109\) です。\(T_R=4000\)、\(T_E=90\) ms では、同じ順に 0.180、0.270、0.579 となり、明るさの順番が逆転します。\(T_R=9000\) ms の FLAIR では、髄液は \(T_I=4300\ln(2/1.123)=2481\) ms で消えます。',
 r'\(T_1\) of white and gray matter comes from a study of volunteers between 0.2 and 7 T, \(T_2\) of brain and muscle from tissue samples, fat and marrow from volunteers at 3 T; other studies differ by tens of percent. The values for edema are representative, not measured. Each picture is scaled to its brightest tissue, blood flow is ignored, and cortical bone and air give no signal at all. The page explains how contrast arises and is not a guide to reading scans.',
 r'白質と灰白質の \(T_1\) は 0.2 から 7 T で健康な人を測った研究、脳と筋肉の \(T_2\) は組織の試料、脂肪と骨髄は 3 T で健康な人を測った研究の値です。ほかの研究とは数十パーセント違うことがあります。浮腫の値は代表的なもので、測定値ではありません。画像はそれぞれ最も明るい組織に合わせて明るさを調整し、血流は無視しています。皮質骨と空気は信号を出しません。このページはコントラストの生まれ方の説明であり、読影の手引きではありません。',
 'Why is dense bone black in every MRI picture, when it is white in CT?','CT で白い密な骨が、どの MRI 画像でも黒いのはなぜですか？',
 r'CT measures how strongly matter stops X-rays, and calcium stops them well. MRI hears only protons that stay in step long enough to be read. Cortical bone holds little water, and what there is loses step within about half a millisecond, long before any echo is taken.',
 r'CT は、物質が X 線をどれだけ強く止めるかを測り、カルシウムはよく止めます。MRI に聞こえるのは、読み取るまで足並みを保てる陽子だけです。皮質骨には水が少なく、その水も約 0.5 ミリ秒で足並みを乱すので、エコーを読むよりずっと前に信号が消えます。',
 [p('TR',r'Repetition time \(T_R\) (ms)',r'繰り返し時間 \(T_R\)（ms）',100,10000,50,4000),p('TE',r'Echo time \(T_E\) (ms)',r'エコー時間 \(T_E\)（ms）',5,200,1,90),p('TI',r'Inversion time \(T_I\) (ms), 0 for none',r'反転時間 \(T_I\)（ms）、0 はなし',0,5000,50,0),c('B',r'Field \(B_0\)',r'磁場 \(B_0\)',0,1,1,0,[['1.5 T','1.5 T'],['3 T','3 T']]),p('z','Height of the slice (mm)','断面の高さ（mm）',-60,96,1,28),p('x','Second cut (mm)','もう一方の切り口（mm）',-80,80,1,5)])])
