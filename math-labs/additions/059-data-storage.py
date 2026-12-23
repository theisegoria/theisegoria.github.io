# Addition by hand: data storage, hard discs and flash (exec'd by build.py). Lab 1 is 3D.
add_expansion('data-storage','Data storage: spinning discs and trapped charge','データ記憶装置：回る円盤と閉じ込めた電荷',r"""A computer keeps its files in one of two ways. A hard disc writes them as magnetized patches on a spinning platter and reaches them with a head on a moving arm, so every read waits for metal to move.

A solid-state drive stores them as small amounts of electric charge trapped in billions of transistors, with nothing to move at all, but each of those cells wears a little every time it is rewritten and slowly leaks.

Almost everything about how storage behaves follows from those two mechanisms: why a disc manages only about a hundred scattered reads a second, why the outside of a disc is faster than the inside, why cheaper flash holds more bits per cell and wears out sooner, and why the same job can take three seconds on one drive and an hour on another.

These experiments open a hard disc, look at the voltage levels inside a flash cell, and run one workload on three kinds of drive.""",r"""コンピュータがファイルを保存する方法は二つあります。ハードディスクは、回転するプラッタの上の磁化した小さな領域として書き込み、動くアームの先のヘッドでそこへ到達するので、読み出しのたびに金属が動くのを待ちます。

ソリッドステートドライブは、数十億個のトランジスタに閉じ込めたわずかな電荷として保存し、動く部分はまったくありませんが、各セルは書き換えるたびに少しずつ傷み、ゆっくりと電荷が漏れます。

記憶装置のふるまいのほとんどは、この二つの仕組みから決まります。ディスクが散らばった読み出しを毎秒 100 回ほどしかこなせない理由、円盤の外側が内側より速い理由、安価なフラッシュほど 1 セルに多くのビットを詰め込み早く寿命を迎える理由、同じ作業があるドライブでは 3 秒、別のドライブでは 1 時間かかる理由です。

ここでの実験では、ハードディスクを開け、フラッシュセルの中の電圧レベルを調べ、一つの作業を三種類のドライブで実行します。""",'engineering','Rotation and circular motion, basic electricity, probability (normal distributions) for the second experiment','回転と円運動、電気の基礎。二つ目の実験では確率（正規分布）','R. H. Arpaci-Dusseau and A. C. Arpaci-Dusseau · Operating Systems: Three Easy Pieces (chapters on hard disk drives and flash-based SSDs)','https://pages.cs.wisc.edu/~remzi/OSTEP/',[
L('hdd-seek','1. Inside a hard disc: seek and spin','1. ハードディスクの中：シークと回転',
 r"""A hard disc stores bits as tiny magnetized regions along circular tracks on both sides of each platter. To read a block the drive must do two mechanical things. It swings the arm so the head sits over the right track, the seek, driven by a flat coil in a magnetic field; the arm accelerates for half the move and brakes for the other half, so the time grows as the square root of the distance.

Try: Seek to a near track, then to a far one, and compare the times.

Then it waits for the spinning disc to bring the block round to the head, on average half a revolution. Once there, data streams past at the speed of the track, and because bits are written at the same spacing everywhere, an outer track, which moves faster, delivers data faster. The head itself does not touch the disc: it flies a few nanometers above it on the air the platter drags round.""",
 r"""ハードディスクは、各プラッタの両面にある円形のトラックに沿って、磁化した小さな領域としてビットを記憶します。あるブロックを読むには、ドライブは二つの機械的な動作をしなければなりません。まず、ヘッドが目的のトラックの上に来るようにアームを振ります。これがシークで、磁場の中の平たいコイルが駆動します。アームは移動の前半で加速し、後半で減速するので、時間は距離の平方根に比例して増えます。

試す：近いトラック、次に遠いトラックへシークして、時間を比べてください。

次に、回転する円盤がブロックをヘッドの下に運んでくるのを待ちます。平均して半回転です。そこに着けば、データはトラックの速さで流れてきます。ビットはどこでも同じ間隔で書かれているので、より速く動く外側のトラックほど、データを速く届けます。ヘッド自体は円盤に触れません。プラッタが引きずる空気に乗って、数ナノメートル上を飛んでいます。""",
 [('Seek time','シーク時間',r"t_{\rm seek}=t_{\rm settle}+(t_{\rm full}-t_{\rm settle})\sqrt{d}"),
  ('Mean rotational delay','平均の回転待ち時間',r"\bar t_{\rm rot}=\frac12\cdot\frac{60}{n}"),
  ('Reads per second','毎秒の読み出し回数',r"\mathrm{IOPS}\approx\frac{1}{\bar t_{\rm seek}+\bar t_{\rm rot}}"),
  ('Data rate on a track','トラック上のデータ速度',r"\text{rate}=\frac{n}{60}\,2\pi r\,\rho_{\rm bit}"),
  ('Mean root of the distance','距離の平方根の平均',r"\mathbb E\sqrt{|x-y|}=\tfrac{8}{15}")],
 r'With a settle time of 0.8 ms and a full-stroke seek of 16 ms, the mean seek between two random tracks is \(0.8+15.2\times\tfrac{8}{15}=8.9\) ms. At 7200 rpm one turn takes 8.33 ms, so the mean wait is 4.17 ms and the drive manages \(1/(8.9+4.17\ \mathrm{ms})=76\) random reads a second; at 15000 rpm the wait falls to 2 ms and the figure rises only to 92. At 7200 rpm the outermost track (46 mm) passes the head at 125 km/h and reads 250 MB/s; the innermost (20.5 mm) reads 111 MB/s.',
 r'整定時間 0.8 ms、フルストロークのシーク 16 ms とすると、ランダムな二つのトラックの間の平均シークは \(0.8+15.2\times\tfrac{8}{15}=8.9\) ms です。7200 rpm では 1 回転に 8.33 ms かかるので、平均の待ち時間は 4.17 ms で、ドライブは毎秒 \(1/(8.9+4.17\ \mathrm{ms})=76\) 回のランダム読み出しをこなします。15000 rpm では待ち時間は 2 ms に減りますが、この値は 92 にしかなりません。7200 rpm では、最も外側のトラック（46 mm）は時速 125 km でヘッドの下を通り、250 MB/s で読めます。最も内側（20.5 mm）は 111 MB/s です。',
 r'The drive is a generic 3.5 inch design with three platters, drawn with its cover and upper magnet plate removed, and its spin is slowed about a thousand times. Seek and density figures are typical of a desktop drive, not a particular model; real drives also reorder queued requests and cache data, which the third experiment touches on.',
 r'ドライブは、プラッタ 3 枚の一般的な 3.5 インチの設計で、カバーと上側の磁石の板を外して描いています。回転は約 1000 分の 1 に遅くしています。シークと記録密度の数値はデスクトップ用ドライブの典型的な値で、特定の製品のものではありません。実際のドライブは待ち行列の要求を並べ替えたり、データをキャッシュしたりもします。これは三つ目の実験で少し扱います。',
 'Why does doubling a disc’s spin speed not double the number of random reads it can do?','ディスクの回転数を 2 倍にしても、ランダム読み出しの回数が 2 倍にならないのはなぜですか？',
 r'A random read costs a seek plus a rotational wait, and spinning faster shortens only the wait. With a mean seek of about 9 ms and a wait of about 4 ms, halving the wait removes 2 ms of 13, a gain of under a fifth.',
 r'ランダム読み出しにはシークと回転待ちが必要で、回転を速くして短くなるのは待ち時間だけです。平均シークが約 9 ms、待ち時間が約 4 ms なら、待ち時間を半分にしても 13 ms のうち 2 ms が減るだけで、改善は 5 分の 1 に届きません。',
 [c('rpm','Spindle speed','回転数',0,3,1,1,[['5400 rpm','5400 rpm'],['7200 rpm','7200 rpm'],['10000 rpm','10000 rpm'],['15000 rpm','15000 rpm']]),p('r','Track radius (mm)','トラックの半径（mm）',20.5,46,0.5,38)]),
L('nand-levels','2. Flash memory: levels of trapped charge','2. フラッシュメモリ：閉じ込めた電荷のレベル',
 r"""A flash cell is a transistor with an extra, electrically isolated layer beside its channel. Electrons forced into that layer stay for years and raise the gate voltage needed to switch the transistor on, its threshold voltage. One bit per cell needs only two states, charged or not.

Try: Store more bits in each cell, then wear it, and watch the curves begin to overlap.

To store more, the drive programs each cell to one of 4, 8 or 16 threshold voltages and reads it back by comparing against reference voltages placed between the levels. The levels are not sharp: cells differ, each write disturbs the insulator a little, and trapped charge slowly leaks, so every level is a bell curve that widens with use and drifts with time. Where neighboring curves overlap, cells are misread. Packing in more bits narrows the gaps, so the same wear causes far more errors.""",
 r"""フラッシュセルは、チャネルのそばに電気的に絶縁された層を余分にもつトランジスタです。その層に押し込まれた電子は何年もとどまり、トランジスタをオンにするのに必要なゲート電圧、すなわちしきい値電圧を上げます。1 セルに 1 ビットなら、帯電しているかいないかの二つの状態で足ります。

試す：1 セルのビット数を増やし、次にセルを傷ませて、曲線が重なり始める様子を見てください。

より多く記憶するために、ドライブは各セルを 4、8、または 16 通りのしきい値電圧のどれかに書き込み、レベルの間に置いた参照電圧と比べて読み出します。レベルは鋭くありません。セルには個体差があり、書き込みのたびに絶縁膜が少し傷み、閉じ込めた電荷はゆっくり漏れるので、各レベルは、使うほど広がり時間とともにずれる釣鐘形の分布になります。隣どうしの曲線が重なるところでは、セルが読み誤られます。ビットを多く詰め込むとすき間が狭くなるので、同じ傷みでもはるかに多くの誤りが生じます。""",
 [('Number of levels','レベルの数',r"\text{levels}=2^{b}"),
  ('Chance of a misread','読み誤りの確率',r"p_{i\to i+1}=Q\!\left(\frac{V_{{\rm ref},i}-\mu_i}{\sigma_i}\right)"),
  ('Raw bit error rate','生のビット誤り率',r"\mathrm{RBER}=\frac{1}{b\,2^{b}}\sum_i\bigl(p_{i\to i+1}+p_{i+1\to i}\bigr)"),
  ('Tail of the bell curve','釣鐘形の裾',r"Q(x)=\tfrac12\operatorname{erfc}\frac{x}{\sqrt2}")],
 r'Three bits per cell means 8 levels: the seven programmed ones share a window of 4.8 V, 0.8 V apart, and after 1000 cycles each is about 125 mV wide, so a reference halfway between two neighbors is 2.9 standard deviations from each and the raw bit error rate is about \(8\times10^{-4}\). The same cells at 3000 cycles reach \(5\times10^{-3}\), the limit this model takes for error correction. With these representative numbers the limit is reached near 51000 cycles for one bit per cell, 10000 for two, 3000 for three and 1000 for four.',
 r'1 セルあたり 3 ビットでは 8 レベルになります。書き込まれた 7 つのレベルは 4.8 V の窓を 0.8 V 間隔で分け合い、1000 回の書き換えの後には、それぞれの幅が約 125 mV になります。隣どうしの中間に置いた参照電圧はどちらからも標準偏差の 2.9 倍離れていて、生のビット誤り率は約 \(8\times10^{-4}\) です。同じセルは 3000 回で \(5\times10^{-3}\) に達します。これはこのモデルで誤り訂正の限界とした値です。ここで使った代表的な数値では、限界に達するのは 1 ビットで約 51000 回、2 ビットで 10000 回、3 ビットで 3000 回、4 ビットで 1000 回です。',
 r'The distributions are idealized as Gaussians with widths and drifts chosen to give typical endurance figures; real cells have asymmetric tails, interfere with their neighbors and depend strongly on temperature. The error-correction limit is indicative. Voltages are representative of a NAND cell, not a specification.',
 r'分布は、典型的な書き換え寿命になるように幅とずれを選んだガウス分布として理想化しています。実際のセルの分布は非対称な裾をもち、隣のセルと干渉し、温度に強く依存します。誤り訂正の限界は目安です。電圧は NAND セルの代表的な値で、仕様ではありません。',
 'Why does flash that stores more bits per cell wear out sooner?','1 セルあたりのビット数が多いフラッシュほど早く寿命を迎えるのはなぜですか？',
 r'More bits means more voltage levels inside the same window, so the gaps between them are narrower. Wear widens every level by about the same amount, and a narrow gap is closed, and the data becomes unreadable, after far fewer rewrites than a wide one.',
 r'ビット数が多いと、同じ窓の中により多くの電圧レベルが入るので、その間隔が狭くなります。書き換えによる傷みは、どのレベルもほぼ同じだけ広げます。狭いすき間は、広いすき間よりはるかに少ない書き換え回数で埋まり、データが読めなくなります。',
 [p('bits','Bits per cell','1 セルあたりのビット数',1,4,1,3),p('lc',r'Program/erase cycles: \(\log_{10}\)',r'書き込み・消去の回数：\(\log_{10}\)',1,5,0.05,3),p('mo','Retention time (months)','保持時間（月）',0,60,1,12),p('dv','Shift of the gold reference (V)','金色の参照電圧のずれ（V）',-0.5,0.5,0.01,0)]),
L('storage-latency','3. One job, three drives','3. 一つの作業、三つのドライブ',
 r"""How long a read takes depends less on how much data there is than on how it is laid out. Data in one long run streams at the drive’s sequential rate. Data scattered in small pieces costs one access each, and here the drives part company.

Try: Compare one long run of data with many scattered pieces on the three drives.

A disc needs about 13 ms of mechanical motion per access. A SATA solid-state drive needs about 90 microseconds and can work on 32 requests at once; an NVMe drive, attached directly to the PCIe bus, needs about 25 microseconds and accepts many more. Queueing helps a disc only a little: it can pick the nearest waiting request, but it still has one arm. So the gap between drives is about thirty-fold for a film copied in one piece and several thousand-fold for a database or an operating system starting up.""",
 r"""読み出しにかかる時間は、データの量よりも、その並び方で決まります。一続きのデータは、ドライブの連続読み出しの速さで流れてきます。小さな断片に散らばったデータは、断片ごとに 1 回のアクセスが必要で、ここでドライブの差が現れます。

試す：一続きのデータと散らばった多数の断片で、三つのドライブを比べてください。

ディスクは 1 回のアクセスに約 13 ms の機械的な動きを必要とします。SATA のソリッドステートドライブは約 90 マイクロ秒で、同時に 32 個の要求を処理できます。PCIe バスに直接つながる NVMe ドライブは約 25 マイクロ秒で、さらに多くの要求を受け付けます。待ち行列はディスクをわずかしか助けません。待っている要求のうち最も近いものを選べますが、アームは一本しかないからです。そのため、ドライブの間の差は、一続きでコピーする映画ではおよそ 30 倍、データベースや OS の起動では数千倍になります。""",
 [('Time for the job','作業にかかる時間',r"t=\frac{N_{\rm rand}}{\mathrm{IOPS}}+\frac{B_{\rm seq}}{R_{\rm seq}}"),
  ('Solid-state drive','ソリッドステートドライブ',r"\mathrm{IOPS}_{\rm SSD}=\frac{\min(q,\,q_{\max})}{t_{\rm access}}"),
  ('Hard disc','ハードディスク',r"\mathrm{IOPS}_{\rm disc}=\frac{1}{\bar t_{\rm seek}+\bar t_{\rm rot}}"),
  ('Number of scattered reads','散らばった読み出しの回数',r"N_{\rm rand}=\frac{B_{\rm rand}}{4096}")],
 r'One gibibyte is 262144 blocks of 4 KiB. Read in one run it takes 5.4 s on the disc (200 MB/s), 2.0 s on SATA (550 MB/s) and 0.15 s on NVMe (7000 MB/s). Read as scattered blocks one at a time it takes \(262144/76=3427\) s, 57 minutes, on the disc, 23.6 s on SATA and 6.6 s on NVMe. With 32 requests in flight the disc improves to 267 reads a second, the SATA drive reaches 356000 and the NVMe drive 1.28 million.',
 r'1 ギビバイトは 4 KiB のブロック 262144 個です。一続きで読むと、ディスク（200 MB/s）で 5.4 s、SATA（550 MB/s）で 2.0 s、NVMe（7000 MB/s）で 0.15 s かかります。散らばったブロックとして 1 個ずつ読むと、ディスクでは \(262144/76=3427\) s、すなわち 57 分、SATA では 23.6 s、NVMe では 6.6 s です。同時に 32 個の要求を出すと、ディスクは毎秒 267 回に改善し、SATA ドライブは 356000 回、NVMe ドライブは 128 万回に達します。',
 r'Access times and rates are round, typical figures. The model ignores caches, read-ahead, the file system and the fact that a busy flash drive must also erase and move data in the background, which can slow sustained writes considerably. The queueing gain for the disc is a simple approximation.',
 r'アクセス時間と速さは、切りのよい典型的な数値です。このモデルは、キャッシュ、先読み、ファイルシステムを無視しています。また、使用中のフラッシュドライブは裏でデータの消去や移動も行わなければならず、連続した書き込みがかなり遅くなることがありますが、それも無視しています。待ち行列によるディスクの改善は単純な近似です。',
 'Why does replacing a disc with an SSD speed up starting programs far more than copying a large film?','ディスクを SSD に替えると、大きな映画のコピーよりもプログラムの起動のほうがはるかに速くなるのはなぜですか？',
 r'A film is one long run, which a disc reads at a steady 200 MB/s, only a few times slower than flash. Starting a program reads thousands of small pieces from all over the drive, and each costs the disc a seek and half a turn but costs flash almost nothing.',
 r'映画は一続きのデータで、ディスクでも 200 MB/s で安定して読めます。フラッシュより数倍遅いだけです。プログラムの起動では、ドライブのあちこちから数千個の小さな断片を読みます。ディスクでは断片ごとにシークと半回転が必要ですが、フラッシュではほとんど何もかかりません。',
 [p('lg',r'Data to read: \(\log_2\) bytes',r'読み出すデータ量：\(\log_2\) バイト',24,36,1,30),p('rnd','Random share (%)','ランダムな割合（%）',0,100,1,50),p('lq',r'Queue depth: \(\log_2 q\)',r'キュー深度：\(\log_2 q\)',0,7,1,0)])])
