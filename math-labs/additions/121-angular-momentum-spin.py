# Addition by hand: angular-momentum-spin (exec'd by build.py). Lab 1 is 3D.
add_expansion('angular-momentum-spin','Angular momentum and spin','角運動量とスピン',r"""In 1922 Otto Stern and Walther Gerlach sent a beam of silver atoms between the poles of a specially shaped magnet and found it split in two, where any classical picture of a spinning magnet predicted a continuous smear.

Angular momentum in quantum mechanics is quantized: measured along any axis, it takes only the values \(m\hbar\), with \(m\) running from \(-j\) to \(+j\) in whole steps, and the length of the vector is \(\sqrt{j(j+1)}\,\hbar\), always longer than its largest projection. The number \(j\) may be a whole number, as it is for the orbital motion of an electron, or a half-integer, which no orbital motion can produce: that is spin, an angular momentum carried by the particle itself.

Three facts organize the subject. Measuring along one axis destroys what was known along another, and the probabilities are given by the rotation matrices \(d^{\,j}\), which for spin \(\tfrac12\) involve half angles and make a turn of \(360^\circ\) multiply the state by \(-1\). Large \(j\) recovers the classical arrow, because the quantum spread shrinks compared with the length.

And two angular momenta add not as arrows but as a change of basis, from product states to coupled states of definite total \(J\), with the Clebsch–Gordan coefficients as the entries of the table. These experiments fire atoms through a chain of Stern–Gerlach analyzers, rotate a spin of any size and compare it with a classical cone, and build the coupling table exactly.""",r"""1922 年、オットー・シュテルンとヴァルター・ゲルラッハは、特別な形の磁石の極の間に銀原子のビームを通し、それが二つに分かれることを見つけました。回転する磁石という古典的な描像では、連続的に広がるはずでした。

量子力学の角運動量は量子化されています。どの軸に沿って測っても \(m\hbar\) の値しかとらず、\(m\) は \(-j\) から \(+j\) まで 1 ずつ変わります。ベクトルの長さは \(\sqrt{j(j+1)}\,\hbar\) で、最大の射影よりも常に長くなります。\(j\) は電子の軌道運動のように整数のこともあれば、どんな軌道運動からも生じない半整数のこともあります。後者がスピン、つまり粒子そのものがもつ角運動量です。

この分野は三つの事実でまとまります。一つの軸に沿って測ると別の軸について分かっていたことは消え、その確率は回転行列 \(d^{\,j}\) で与えられます。スピン \(\tfrac12\) ではそこに半分の角度が現れ、\(360^\circ\) 回すと状態に \(-1\) がかかります。\(j\) が大きいと量子的なばらつきが長さに比べて小さくなり、古典的な矢印が戻ってきます。

そして二つの角運動量は矢印のようには足されず、積状態から全角運動量 \(J\) が確定した結合状態への基底の取り替えとして足されます。その表の成分がクレブシュ–ゴルダン係数です。ここでの実験では、原子をシュテルン–ゲルラッハ分析器の列に通し、任意の大きさのスピンを回して古典的な円錐と比べ、結合の表を厳密に組み立てます。""",'physics','Quantum states and measurement, complex vectors and matrices, rotations','量子状態と測定、複素ベクトルと行列、回転','MIT OpenCourseWare · 8.05 Quantum Physics II (B. Zwiebach); also J. J. Sakurai and J. Napolitano, Modern Quantum Mechanics','https://ocw.mit.edu/courses/8-05-quantum-physics-ii-fall-2013/',[
L('angmom-stern-gerlach','1. Stern–Gerlach analyzers: quantized spots and lost memory','1. シュテルン–ゲルラッハ分析器：量子化された斑点と消える記憶',
 r"""An atom with magnetic moment \(\boldsymbol\mu\) feels no net force in a uniform field, but in a field that grows along \(z\) it is pushed with \(F_z=\mu_z\,\partial B_z/\partial z\). The Stern–Gerlach magnet makes that gradient with a knife-edge pole above the beam and a grooved pole below it.

Try: Press Play to fire the atoms one by one and watch the counts approach the probabilities.

Since \(\mu_z\) is proportional to \(J_z=m\hbar\), the beam splits into \(2j+1\) separate beams, one for each \(m\), instead of spreading into a band. An analyzer is such a magnet with a beam stop that passes one beam. The first here passes \(m=+j\) along the vertical.

A second analyzer rolled through \(\theta\) about the beam finds the outcome \(m'\) along its own axis with probability \(|d^{\,j}_{m'j}(\theta)|^2\), the binomial law below, and the atoms it passes have forgotten the vertical: send them into a third analyzer along the vertical again and some come out with \(m=-j\), which the first analyzer had removed.""",
 r"""磁気モーメント \(\boldsymbol\mu\) をもつ原子は一様な磁場の中では正味の力を受けませんが、\(z\) 方向に強くなる磁場の中では \(F_z=\mu_z\,\partial B_z/\partial z\) で押されます。シュテルン–ゲルラッハの磁石は、ビームの上にナイフエッジの極を、下に溝のある極を置いてこの勾配を作ります。

試す：再生を押すと原子が一つずつ飛び、計数が確率に近づいていく様子が見られます。

\(\mu_z\) は \(J_z=m\hbar\) に比例するので、ビームは帯状に広がるのではなく、\(m\) ごとに一本ずつ、\(2j+1\) 本の別々のビームに分かれます。分析器とは、この磁石に一本のビームだけを通すビーム止めを付けたものです。ここでの 1 台目は鉛直方向の \(m=+j\) を通します。

ビームのまわりに \(\theta\) だけ回した 2 台目は、自分の軸に沿った結果 \(m'\) を確率 \(|d^{\,j}_{m'j}(\theta)|^2\)（下の二項分布）で見つけます。そこを通った原子は鉛直方向のことを忘れています。再び鉛直方向の 3 台目に送ると、1 台目が取り除いたはずの \(m=-j\) の原子が出てきます。""",
 [('Force on an atom','原子にはたらく力',r"F_z=\mu_z\frac{\partial B_z}{\partial z}"),
  ('Magnetic moment','磁気モーメント',r"\mu_z=\gamma\hbar\,m"),
  ('Binomial law','二項分布',r"\begin{aligned}&P(m'\,|\,m=j,\theta)\\&\quad=\binom{2j}{j+m'}\cos^{2(j+m')}\frac\theta2\,\sin^{2(j-m')}\frac\theta2\end{aligned}"),
  ('Spin one half','スピン 1/2',r"P_{\frac12}=\cos^2\frac\theta2")],
 r'In the 1922 experiment a silver atom (\(j=\tfrac12\), \(\mu_z=\pm\mu_B=\pm9.27\times10^{-24}\) J/T) crossed a gradient of about \(10^3\) T/m: the force \(9.3\times10^{-21}\) N on a mass of \(1.79\times10^{-25}\) kg gives \(5.2\times10^{4}\ \mathrm{m/s^2}\), and over 3.5 cm at 550 m/s (64 µs) a sideways shift of 0.1 mm each way, the 0.2 mm split they saw. For three analyzers at \(0^\circ,90^\circ,0^\circ\) with spin \(\tfrac12\): half the atoms pass the second, and half of those land in the \(-\tfrac12\) spot of the third, a quarter of all, where without the middle analyzer there would be none. For \(j=1\) and one analyzer at \(60^\circ\) the spots \(+1,0,-1\) receive \(\cos^4 30^\circ=\tfrac9{16}\), \(2\cos^2 30^\circ\sin^2 30^\circ=\tfrac38\) and \(\sin^4 30^\circ=\tfrac1{16}\).',
 r'1922 年の実験では、銀原子（\(j=\tfrac12\)、\(\mu_z=\pm\mu_B=\pm9.27\times10^{-24}\) J/T）が約 \(10^3\) T/m の勾配を横切りました。質量 \(1.79\times10^{-25}\) kg にかかる力 \(9.3\times10^{-21}\) N は \(5.2\times10^{4}\ \mathrm{m/s^2}\) の加速度を与え、550 m/s で 3.5 cm を通る 64 µs の間に左右それぞれ 0.1 mm ずれます。彼らが見た 0.2 mm の分裂です。スピン \(\tfrac12\) で \(0^\circ,90^\circ,0^\circ\) の 3 台の分析器では、原子の半分が 2 台目を通り、そのうち半分が 3 台目の \(-\tfrac12\) の斑点に届きます。全体の 4 分の 1 で、真ん中の分析器がなければ 0 です。\(j=1\) で \(60^\circ\) の分析器 1 台なら、斑点 \(+1,0,-1\) には \(\cos^4 30^\circ=\tfrac9{16}\)、\(2\cos^2 30^\circ\sin^2 30^\circ=\tfrac38\)、\(\sin^4 30^\circ=\tfrac1{16}\) が届きます。',
 r'The drawing exaggerates the deflections about a thousand times and scales them by \(1/j\) so that every \(j\) fits the same gap; the probabilities are exact. Silver has \(j=\tfrac12\); the other values stand for atoms with that total angular momentum, whose \(g\)-factors would change the spacing but not the number of spots or their probabilities. The real field also has a gradient across the beam, and the clean splitting along \(\mathbf n\) holds because the moment precesses rapidly about the strong field, averaging the transverse force away. The drawing takes \(\gamma>0\), so \(m=+j\) bends toward the knife edge; in silver the moment comes from one electron, with \(\gamma<0\), so every beam is mirrored, which changes no probability. Beams are drawn as glowing lines; real atomic beams are invisible.',
 r'図は偏向を約 1000 倍に誇張し、どの \(j\) も同じすき間に収まるよう \(1/j\) で縮めています。確率は厳密です。銀は \(j=\tfrac12\) で、他の値はその全角運動量をもつ原子を表します。その \(g\) 因子は斑点の間隔を変えますが、斑点の数と確率は変えません。実際の磁場にはビームを横切る方向の勾配もありますが、磁気モーメントが強い磁場のまわりを速く歳差運動して横向きの力が平均されて消えるので、\(\mathbf n\) 方向へのきれいな分裂が成り立ちます。図では \(\gamma>0\) としているので、\(m=+j\) はナイフエッジの側へ曲がります。銀の磁気モーメントは 1 個の電子によるもので \(\gamma<0\) なので、すべてのビームが鏡に映したように入れ替わりますが、確率は変わりません。ビームは光る線で描いていますが、実際の原子ビームは見えません。',
 'Why does a classical spinning magnet predict a smear rather than spots?','古典的な回転する磁石では、斑点ではなく広がった帯になると予想されるのはなぜですか？',
 r'Its moment can point in any direction, so \(\mu_z\) takes every value between \(-\mu\) and \(+\mu\) and the deflections fill a continuous band. The spots show that \(\mu_z\) takes only \(2j+1\) values.',
 r'その磁気モーメントはどの方向も向けるので、\(\mu_z\) は \(-\mu\) と \(+\mu\) の間のすべての値をとり、偏向は連続した帯を埋めます。斑点は、\(\mu_z\) が \(2j+1\) 個の値しかとらないことを示しています。',
 [p('j',r'Angular momentum \(j\)',r'角運動量 \(j\)',0.5,2,0.5,0.5)+[[['1/2','1/2'],['1','1'],['3/2','3/2'],['2','2']]],p('mid','Analyzer 2','分析器 2',0,1,1,1)+[[['Out','外す'],['In','入れる']]],p('th2',r'Analyzer 2 angle \(\theta_2\) (°)',r'分析器 2 の角度 \(\theta_2\)（°）',0,360,1,90),p('keep','Analyzer 2 passes','分析器 2 が通すビーム',0,1,1,0)+[[['Upper beam','上のビーム'],['Lower beam','下のビーム']]],p('th3',r'Analyzer 3 angle \(\theta_3\) (°)',r'分析器 3 の角度 \(\theta_3\)（°）',0,360,1,0)]),
L('angmom-rotation','2. Rotating a spin: the d-matrix, the classical cone and the sign at 360°','2. スピンを回す：d 行列、古典的な円錐、360° での符号',
 r"""Turn the state \(|j,m\rangle\) through an angle \(\beta\) about the \(y\) axis and measure \(J_z\) again. The amplitudes for the outcomes \(m'\) are the entries of Wigner’s matrix \(d^{\,j}(\beta)\), and their squares, plotted against \(\beta\), show the probability flowing from \(m'=m\) at \(0^\circ\) to \(m'=-m\) at \(180^\circ\).

Try: Drag the gold points, or press Play.

Each single measurement gives a whole number of steps, yet the average follows the classical projection \(m\cos\beta\), and the spread matches a classical arrow of length \(\sqrt{j(j+1)}\) smeared round a cone of fixed \(J_z=m\): raise \(j\) and the bars settle onto the classical curve, whose edges are where the arrow’s projection turns back.

The strip below follows the amplitude to stay put over two whole turns: after \(360^\circ\) it has come back multiplied by \((-1)^{2j}\), so every half-integer spin returns as minus itself and only \(720^\circ\) restores it.""",
 r"""状態 \(|j,m\rangle\) を \(y\) 軸のまわりに角度 \(\beta\) だけ回し、もう一度 \(J_z\) を測ります。結果 \(m'\) の振幅はウィグナーの行列 \(d^{\,j}(\beta)\) の成分で、その 2 乗を \(\beta\) に対して描くと、確率が \(0^\circ\) での \(m'=m\) から \(180^\circ\) での \(m'=-m\) へ流れていく様子が分かります。

試す：金色の点をドラッグするか、再生を押してください。

1 回ごとの測定は整数段の値を与えますが、平均は古典的な射影 \(m\cos\beta\) に従い、ばらつきは \(J_z=m\) を保ったまま円錐のまわりに広げた長さ \(\sqrt{j(j+1)}\) の古典的な矢印と一致します。\(j\) を大きくすると、棒は古典的な曲線に重なっていきます。曲線の両端は、矢印の射影が折り返す点です。

下の帯は、同じ状態にとどまる振幅を 2 回転にわたって追います。\(360^\circ\) で振幅は \((-1)^{2j}\) 倍になって戻るので、半整数のスピンはどれも符号が反転した状態に戻り、\(720^\circ\) でようやく元に戻ります。""",
 [('Rotation matrix','回転行列',r"d^{\,j}_{m'm}(\beta)=\langle j\,m'|e^{-i\beta J_y/\hbar}|j\,m\rangle"),
  ('Total probability','確率の合計',r"\sum_{m'}|d^{\,j}_{m'm}|^2=1"),
  ('Average','平均',r"\langle J_z\rangle=m\hbar\cos\beta"),
  ('Spread','ばらつき',r"(\Delta J_z)^2=\tfrac12\bigl[j(j+1)-m^2\bigr]\hbar^2\sin^2\beta"),
  ('One full turn','1 回転',r"d^{\,j}(2\pi)=(-1)^{2j}\,\mathbb 1")],
 r'For \(j=1\), \(m=1\) and \(\beta=90^\circ\), the first column of \(d^{1}\) is \(\bigl(\tfrac{1+\cos\beta}2,\ \tfrac{\sin\beta}{\sqrt2},\ \tfrac{1-\cos\beta}2\bigr)=\bigl(\tfrac12,\tfrac1{\sqrt2},\tfrac12\bigr)\), so the outcomes \(+1,0,-1\) have probabilities \(\tfrac14,\tfrac12,\tfrac14\). The mean is 0, as \(\cos90^\circ=0\) requires, and the variance is \(\tfrac14+\tfrac14=\tfrac12=\tfrac12\,(2-1)\sin^2 90^\circ\). For \(j=\tfrac12\), \(d^{1/2}(\beta)\) has entries \(\cos\tfrac\beta2\) and \(\pm\sin\tfrac\beta2\), which at \(\beta=2\pi\) give \(-1\) on the diagonal.',
 r'\(j=1\)、\(m=1\)、\(\beta=90^\circ\) では、\(d^{1}\) の第 1 列は \(\bigl(\tfrac{1+\cos\beta}2,\ \tfrac{\sin\beta}{\sqrt2},\ \tfrac{1-\cos\beta}2\bigr)=\bigl(\tfrac12,\tfrac1{\sqrt2},\tfrac12\bigr)\) なので、結果 \(+1,0,-1\) の確率は \(\tfrac14,\tfrac12,\tfrac14\) です。平均は \(\cos90^\circ=0\) のとおり 0 で、分散は \(\tfrac14+\tfrac14=\tfrac12=\tfrac12\,(2-1)\sin^2 90^\circ\) です。\(j=\tfrac12\) では \(d^{1/2}(\beta)\) の成分は \(\cos\tfrac\beta2\) と \(\pm\sin\tfrac\beta2\) で、\(\beta=2\pi\) では対角成分が \(-1\) になります。',
 r'The signs of the amplitudes depend on conventions (rotation about \(y\), the Condon–Shortley phases); the probabilities do not. The factor \((-1)^{2j}\) cannot be seen by measuring one spin, since every probability is a square; it was observed in 1975 by splitting a neutron beam, turning the spins in one arm with a magnetic field and recombining, where the interference fringes repeat only after \(720^\circ\). The classical curve is the density of the projection, not a probability per step, and it diverges at its edges.',
 r'振幅の符号は約束事（\(y\) 軸のまわりの回転、コンドン–ショートレーの位相）によりますが、確率はよりません。確率はすべて 2 乗なので、因子 \((-1)^{2j}\) は 1 個のスピンを測っても見えません。1975 年、中性子ビームを二つに分け、一方の腕で磁場によりスピンを回してから再び重ねる実験で観測されました。干渉縞は \(720^\circ\) ごとにしか繰り返しません。古典的な曲線は射影の密度で、1 段あたりの確率ではなく、両端で発散します。',
 'Why do the bars approach the classical curve as j grows?','j が大きくなると棒が古典的な曲線に近づくのはなぜですか？',
 r'The mean and the variance are exactly those of the classical cone for every \(j\), and as \(j\) grows the steps of size 1 become fine compared with the spread, so the histogram of steps approaches the continuous density.',
 r'平均と分散はどの \(j\) でも古典的な円錐のものとちょうど一致し、\(j\) が大きくなると大きさ 1 の段がばらつきに比べて細かくなるので、段のヒストグラムが連続的な密度に近づきます。',
 [p('j',r'Spin \(j\)',r'スピン \(j\)',0.5,8,0.5,2),p('k',r'Initial state \(m=j-k\): \(k\)',r'初めの状態 \(m=j-k\) の \(k\)',0,16,1,0),p('beta',r'Rotation angle \(\beta\) (°)',r'回転角 \(\beta\)（°）',0,720,1,70)]),
L('angmom-coupling','3. Adding angular momenta: the Clebsch–Gordan table','3. 角運動量の合成：クレブシュ–ゴルダンの表',
 r"""Two angular momenta \(j_1\) and \(j_2\), the orbit and the spin of an electron or the spins of two particles, can be described by the product states \(|m_1,m_2\rangle\), in which each part has a definite projection, or by coupled states \(|J,M\rangle\), in which the total has a definite length and projection. Both bases span the same \((2j_1+1)(2j_2+1)\) states.

Try: Drag the gold point to pick a product state; its row shows how it divides among the values of \(J\).

Only \(M=m_1+m_2\) is shared, so each diagonal of the grid of product states is mixed only within itself, and \(J\) runs from \(|j_1-j_2|\) to \(j_1+j_2\). Counting the dots on the diagonals shows why: the top corner is alone, the next diagonal has two, and so on, so each value of \(J\) claims one L-shaped shell of \(2J+1\) states. The coefficients that turn one basis into the other are computed exactly here from Racah’s formula: each is the square root of a fraction, with a sign.""",
 r"""二つの角運動量 \(j_1\) と \(j_2\)（電子の軌道とスピン、あるいは二つの粒子のスピン）は、各部分の射影が確定した積状態 \(|m_1,m_2\rangle\) でも、全体の長さと射影が確定した結合状態 \(|J,M\rangle\) でも記述できます。どちらの基底も同じ \((2j_1+1)(2j_2+1)\) 個の状態を張ります。

試す：金色の点をドラッグして積状態を選ぶと、その行が \(J\) の各値への分かれ方を示します。

共通なのは \(M=m_1+m_2\) だけなので、積状態の格子の各対角線はその中だけで混ざり、\(J\) は \(|j_1-j_2|\) から \(j_1+j_2\) までをとります。対角線上の点を数えると理由が分かります。右上の角は一つだけ、次の対角線には二つ、と続くので、\(J\) の各値が \(2J+1\) 個の状態からなる L 字形の殻を一つずつ受け持ちます。一方の基底をもう一方に変える係数を、ここではラカーの公式から厳密に計算します。どれも符号のついた分数の平方根です。""",
 [('Coupled state','結合状態',r"\begin{aligned}&|J,M\rangle\\&\quad=\sum_{m_1+m_2=M}\langle j_1m_1\,j_2m_2|J\,M\rangle\,|m_1,m_2\rangle\end{aligned}"),
  ('Allowed totals','許される合計',r"|j_1-j_2|\le J\le j_1+j_2"),
  ('Counting states','状態の数',r"(2j_1+1)(2j_2+1)=\sum_{J}(2J+1)"),
  ('Average length','長さの平均',r"\begin{aligned}\langle J^2\rangle_{m_1m_2}=\hbar^2\bigl[&j_1(j_1+1)+j_2(j_2+1)\\&{}+2m_1m_2\bigr]\end{aligned}")],
 r'Two spins \(\tfrac12\) give \(2\times2=4=3+1\): the triplet \(|1,0\rangle=\tfrac1{\sqrt2}(|{\uparrow\downarrow}\rangle+|{\downarrow\uparrow}\rangle)\) and the singlet \(|0,0\rangle=\tfrac1{\sqrt2}(|{\uparrow\downarrow}\rangle-|{\downarrow\uparrow}\rangle)\). Two spins 1 give \(9=5+3+1\), and in the block \(M=0\) the singlet is \(\tfrac1{\sqrt3}(|1,-1\rangle-|0,0\rangle+|-1,1\rangle)\), while \(\langle1\,0\,1\,0|1\,0\rangle=0\). An orbital \(\ell=1\) with spin \(\tfrac12\) gives \(6=4+2\), and \(|\tfrac32,\tfrac12\rangle=\sqrt{\tfrac23}\,|0,+\tfrac12\rangle+\sqrt{\tfrac13}\,|1,-\tfrac12\rangle\): the fine-structure level \(p_{3/2}\).',
 r'二つのスピン \(\tfrac12\) からは \(2\times2=4=3+1\) で、三重項 \(|1,0\rangle=\tfrac1{\sqrt2}(|{\uparrow\downarrow}\rangle+|{\downarrow\uparrow}\rangle)\) と一重項 \(|0,0\rangle=\tfrac1{\sqrt2}(|{\uparrow\downarrow}\rangle-|{\downarrow\uparrow}\rangle)\) ができます。二つのスピン 1 からは \(9=5+3+1\) で、\(M=0\) の区画の一重項は \(\tfrac1{\sqrt3}(|1,-1\rangle-|0,0\rangle+|-1,1\rangle)\)、また \(\langle1\,0\,1\,0|1\,0\rangle=0\) です。軌道 \(\ell=1\) とスピン \(\tfrac12\) からは \(6=4+2\) で、\(|\tfrac32,\tfrac12\rangle=\sqrt{\tfrac23}\,|0,+\tfrac12\rangle+\sqrt{\tfrac13}\,|1,-\tfrac12\rangle\) が微細構造の準位 \(p_{3/2}\) です。',
 r'The signs follow the Condon–Shortley convention, in which \(\langle j_1\,j_1\,j_2\,(J-j_1)|J\,J\rangle>0\); other books order \(j_1\) and \(j_2\) differently and some signs change. The L-shaped shells only count states: a coupled state is a superposition along its diagonal, not the dot in its shell. The classical angle in the readout is the vector model’s picture, in which the vectors have lengths \(\sqrt{j(j+1)}\) and precess; it has no direct operational meaning.',
 r'符号はコンドン–ショートレーの約束に従い、\(\langle j_1\,j_1\,j_2\,(J-j_1)|J\,J\rangle>0\) とします。\(j_1\) と \(j_2\) の順序が違う本では符号が変わるものがあります。L 字形の殻は状態を数えるためだけのもので、結合状態は殻の中の点ではなく、対角線に沿った重ね合わせです。表示の古典的な角度は、長さ \(\sqrt{j(j+1)}\) のベクトルが歳差運動するというベクトル模型の描像で、直接の操作的な意味はありません。',
 'Why can a product state never mix two different values of M?','積状態が異なる M の値を混ぜることがないのはなぜですか？',
 r'\(J^2\) commutes with \(J_z=J_{1z}+J_{2z}\), so the coupled states can be chosen with definite \(M\), and a product state already has \(M=m_1+m_2\). Only states with the same \(M\) overlap.',
 r'\(J^2\) は \(J_z=J_{1z}+J_{2z}\) と可換なので、結合状態は \(M\) が確定するように選べ、積状態はもともと \(M=m_1+m_2\) をもちます。重なりがあるのは同じ \(M\) の状態どうしだけです。',
 [p('j1',r'\(j_1\)',r'\(j_1\)',0.5,2,0.5,1),p('j2',r'\(j_2\)',r'\(j_2\)',0.5,2,0.5,1),p('m1',r'\(m_1\)',r'\(m_1\)',-2,2,0.5,1),p('m2',r'\(m_2\)',r'\(m_2\)',-2,2,0.5,-1),p('J',r'Total \(J\)',r'全角運動量 \(J\)',0,4,0.5,1)])])
