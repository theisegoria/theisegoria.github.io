# Addition by hand: spectral graph theory (exec'd by build.py). Labs 1 and 3 are 3D.
add_expansion('spectral-graph-theory','Spectral graph theory: hearing the shape of a network','スペクトルグラフ理論：ネットワークの形を聴く',r"""A graph is a list of who is joined to whom, and a list is hard to look at. Spectral graph theory turns the list into a matrix, the Laplacian, and reads the graph from that matrix’s eigenvalues and eigenvectors, the way the pitch and overtones of a drum tell you about its skin.

The smallest eigenvalues say whether the graph falls into pieces and how narrow its bottlenecks are; the eigenvectors that go with them vary slowly across the graph, so they sort its nodes into clusters and even supply coordinates from which the graph can draw itself. The same numbers set how fast a random walk forgets where it started and how fast heat spreads.

These experiments set a network of beads and springs ringing in its normal modes, cut a graph in two with a single eigenvector, and watch a tangle of edges relax into the solid it secretly was.""",r"""グラフは、誰が誰とつながっているかのリストで、リストは眺めても形が見えません。スペクトルグラフ理論は、このリストをラプラシアンという行列に変え、太鼓の音の高さと倍音から皮の様子が分かるように、その行列の固有値と固有ベクトルからグラフを読み取ります。

小さい固有値は、グラフがいくつかの部分に分かれるかどうか、くびれがどれほど細いかを教えます。それに対応する固有ベクトルはグラフの上でゆっくり変化するので、頂点をまとまりに分け、さらにはグラフが自分自身を描くための座標まで与えます。同じ数が、ランダムウォークが出発点を忘れる速さや、熱が広がる速さも決めます。

ここでの実験では、ビーズとばねのネットワークを基準振動で鳴らし、一つの固有ベクトルでグラフを二つに切り、絡まった辺が、隠れていた立体の形へほどけていくのを見ます。""",'foundations','Graphs, eigenvalues and eigenvectors of symmetric matrices','グラフ、対称行列の固有値と固有ベクトル','Daniel A. Spielman · Spectral and Algebraic Graph Theory (Yale University, book draft and lecture notes)','https://www.cs.yale.edu/homes/spielman/sagt/',[
L('graph-vibration-modes','1. Normal modes: a graph as beads and springs','1. 基準振動：ビーズとばねとしてのグラフ',
 r"""Put a bead of mass \(m\) on every node and a spring of stiffness \(\kappa\) on every edge, and let the beads move up and down. The force on bead \(i\) is the sum of the pulls of its neighbors, \(\kappa\sum_{j\sim i}(u_j-u_i)\), which is \(-\kappa(Lu)_i\) with the Laplacian \(L=D-A\): degrees on the diagonal, \(-1\) for every edge.

Try: Step up through the modes and watch a few large regions of one sign break into neighbors moving against each other.

So the motion obeys \(m\ddot u=-\kappa Lu\), and its normal modes are the eigenvectors of \(L\), each swinging at \(\omega_k=\sqrt{\kappa\lambda_k/m}\). The eigenvalue is the stretching energy of the mode, \(\sum_{i\sim j}(u_i-u_j)^2\) for a unit vector. The constant vector stretches nothing, which is why \(\lambda_0=0\). Low modes change slowly from node to node and split the graph into a few large regions of one sign; high modes set neighbors against each other.""",
 r"""すべての頂点に質量 \(m\) のビーズを置き、すべての辺に強さ \(\kappa\) のばねを付けて、ビーズを上下に動かします。ビーズ \(i\) にはたらく力は隣のビーズが引く力の和 \(\kappa\sum_{j\sim i}(u_j-u_i)\) で、これはラプラシアン \(L=D-A\)（対角に次数、辺ごとに \(-1\)）を使うと \(-\kappa(Lu)_i\) です。

試す：モードを一つずつ上げて、同じ符号の大きな領域が、逆向きに動く隣どうしに分かれていくのを見てください。

したがって運動は \(m\ddot u=-\kappa Lu\) に従い、基準振動は \(L\) の固有ベクトルで、それぞれ \(\omega_k=\sqrt{\kappa\lambda_k/m}\) で揺れます。固有値は、単位ベクトルに対するモードの伸びのエネルギー \(\sum_{i\sim j}(u_i-u_j)^2\) です。定数ベクトルはどのばねも伸ばさないので、\(\lambda_0=0\) となります。低いモードは頂点から頂点へゆっくり変化し、グラフを同じ符号の大きな領域に少数だけ分けます。高いモードは隣どうしを逆向きに動かします。""",
 [('Laplacian','ラプラシアン',r"L=D-A"),
  ('Stretching energy','伸びのエネルギー',r"u^{\mathsf T}Lu=\sum_{i\sim j}(u_i-u_j)^2\ge0"),
  ('Modes and eigenvalues','モードと固有値',r"\begin{aligned}&Lu_k=\lambda_ku_k\\&0=\lambda_0\le\lambda_1\le\dots\le\lambda_{n-1}\end{aligned}"),
  ('Path and ring','道と輪',r"\begin{aligned}\lambda_k^{\rm path}&=2-2\cos\frac{\pi k}{n}\\\lambda_j^{\rm ring}&=2-2\cos\frac{2\pi j}{n}\end{aligned}")],
 r'For the path of 12 beads, \(\lambda_1=2-2\cos(\pi/12)=0.0681\), a slow see-saw with \(\omega_1=0.261\), and the top mode has \(\lambda_{11}=2-2\cos(11\pi/12)=3.932\) with every pair of neighbors opposed. The 5 by 5 grid has \(\lambda_1=\lambda_2=2-2\cos(\pi/5)=0.382\), one mode for each direction. Two 3 by 3 grids joined by a single spring have \(\lambda_1=0.1246\): the two blocks rock against each other, and only the bridge is stretched across a change of sign.',
 r'12 個のビーズの道では \(\lambda_1=2-2\cos(\pi/12)=0.0681\) で、\(\omega_1=0.261\) のゆっくりしたシーソーになります。最も高いモードは \(\lambda_{11}=2-2\cos(11\pi/12)=3.932\) で、隣どうしがすべて逆向きです。5 × 5 の格子では \(\lambda_1=\lambda_2=2-2\cos(\pi/5)=0.382\) で、各方向に一つずつモードがあります。2 つの 3 × 3 格子を 1 本のばねでつなぐと \(\lambda_1=0.1246\) で、2 つのかたまりが互いに逆に揺れ、符号が変わるところで伸びるのは橋のばねだけです。',
 r'The amplitude is exaggerated for viewing and the playback is slowed, with speed growing with \(\sqrt{\lambda_k}\). When an eigenvalue is repeated (the ring, the grid) any combination of its modes is again a mode, so the shape shown is one choice among many. The model is the linear one: small vertical displacements, springs that respond in proportion to the difference in height.',
 r'振幅は見やすいように誇張し、再生は遅くしてあります。速さは \(\sqrt{\lambda_k}\) とともに増えます。固有値が縮退しているとき（輪や格子）は、そのモードのどんな重ね合わせもまたモードなので、表示している形は多くの選び方の一つです。モデルは線形で、小さな上下の変位と、高さの差に比例して応えるばねを仮定しています。',
 'Why is the smallest eigenvalue of every graph Laplacian zero?','どんなグラフのラプラシアンでも、最小の固有値が 0 なのはなぜですか？',
 r'If every bead is raised by the same amount no spring is stretched, so the constant vector has \(u^{\mathsf T}Lu=0\) and is an eigenvector with eigenvalue 0. The energy is a sum of squares, so no eigenvalue can be negative. There is one such zero mode for every connected piece of the graph.',
 r'すべてのビーズを同じだけ持ち上げてもどのばねも伸びないので、定数ベクトルは \(u^{\mathsf T}Lu=0\) を満たし、固有値 0 の固有ベクトルになります。エネルギーは 2 乗の和なので、負の固有値はありえません。このゼロモードは、グラフの連結成分ごとに一つずつあります。',
 [c('graph','Graph','グラフ',0,3,1,3,[['Path','道'],['Ring','輪'],['Grid','格子'],['Two clusters','2 つの塊']]),p('k',r'Mode \(k\)',r'モード \(k\)',1,24,1,1),p('amp','Amplitude','振幅',0.2,1.2,0.05,0.8)]),
L('fiedler-cut','2. The Fiedler vector: cutting a graph with one eigenvector','2. フィードラー・ベクトル：一つの固有ベクトルでグラフを切る',
 r"""A good cut separates the nodes into two sides with few edges between them and plenty of edges inside each. The conductance \(\phi(S)\) measures that: edges cut, divided by the smaller of the two sides’ total degrees.

Try: Here two communities are planted, and you control how dense each is inside and how many edges cross.

Finding the best cut is hard in general, but the second eigenvector does most of the work. Take the normalized Laplacian \(N=I-D^{-1/2}AD^{-1/2}\), its second eigenvalue \(\nu_2\) and eigenvector \(v_2\), sort the nodes by \(x_i=v_2(i)/\sqrt{d_i}\), and try the \(n-1\) cuts along that order. Cheeger’s inequality promises that the best of them has \(\phi\le\sqrt{2\nu_2}\), while no cut at all can beat \(\nu_2/2\).""",
 r"""良いカットは、頂点を 2 つの側に分け、その間の辺が少なく、それぞれの内側の辺が多いものです。コンダクタンス \(\phi(S)\) がそれを測ります。切られる辺の数を、2 つの側の次数の合計のうち小さい方で割った値です。

試す：ここでは 2 つのコミュニティを仕込んであり、それぞれの内側の密度と、横断する辺の数を変えられます。

最良のカットを見つけるのは一般には難しい問題ですが、第 2 固有ベクトルがほとんどの仕事をします。正規化ラプラシアン \(N=I-D^{-1/2}AD^{-1/2}\) の第 2 固有値 \(\nu_2\) と固有ベクトル \(v_2\) をとり、頂点を \(x_i=v_2(i)/\sqrt{d_i}\) の順に並べ、その順序に沿った \(n-1\) 通りのカットを試します。チーガーの不等式は、その中の最良のものが \(\phi\le\sqrt{2\nu_2}\) を満たすことを保証し、一方でどんなカットも \(\nu_2/2\) を下回れません。""",
 [('Conductance of a cut','カットのコンダクタンス',r"\begin{aligned}\phi(S)&=\frac{|E(S,\bar S)|}{\min(\operatorname{vol}S,\operatorname{vol}\bar S)}\\\operatorname{vol}S&=\sum_{i\in S}d_i\end{aligned}"),
  ('Second eigenvalue','第 2 固有値',r"\nu_2=\min_{x\perp D\mathbf 1}\frac{\sum_{i\sim j}(x_i-x_j)^2}{\sum_i d_ix_i^2}"),
  ('Cheeger’s inequality','チーガーの不等式',r"\frac{\nu_2}{2}\le\phi(G)\le\sqrt{2\nu_2}")],
 r'With the default settings (28 nodes, inside probability 0.5, crossing probability 0.06) the graph has 115 edges and \(\nu_2=0.1039\). The best sweep cut falls exactly between the two planted groups: it severs 7 edges and the sides have volumes 109 and 121, so \(\phi=7/109=0.0642\), between the bounds \(0.052\) and \(0.456\). Raise the crossing probability to 0.5, the same as inside, and the structure is gone: \(\nu_2=0.672\) and the cut puts 8 nodes on the wrong side.',
 r'既定の設定（28 頂点、内側の確率 0.5、横断の確率 0.06）では、グラフの辺は 115 本で \(\nu_2=0.1039\) です。最良の掃引カットは、仕込んだ 2 つの集団のちょうど間に入ります。7 本の辺を切り、両側の体積は 109 と 121 なので、\(\phi=7/109=0.0642\) で、限界 \(0.052\) と \(0.456\) の間にあります。横断の確率を内側と同じ 0.5 まで上げると構造は消え、\(\nu_2=0.672\) となって、カットは 8 個の頂点を間違った側に入れます。',
 r'The sweep cut is the best cut along the Fiedler order, not necessarily the best cut of the graph; Cheeger’s inequality bounds how far apart the two can be. Each community is given a ring of edges so that it is connected, and the random edges are added on top, so the inside probability is that of the extra edges. Counting wrong nodes compares with the planted groups, which the algorithm never sees.',
 r'掃引カットは、フィードラー順に沿った中での最良のカットで、グラフ全体の最良のカットとは限りません。両者がどれだけ離れうるかを、チーガーの不等式が抑えます。各コミュニティには、連結になるように輪状の辺を入れ、その上にランダムな辺を加えているので、内側の確率は追加の辺についてのものです。間違った頂点の数は仕込んだ集団と比べたもので、アルゴリズムはその集団を知りません。',
 'What does it mean for a graph if the second eigenvalue is exactly zero?','第 2 固有値がちょうど 0 であることは、グラフについて何を意味しますか？',
 r'The graph is disconnected. A vector that is constant on each piece, with different constants, stretches no edge and is orthogonal to the first eigenvector once the constants are balanced, so it has eigenvalue 0. The number of zero eigenvalues equals the number of connected components.',
 r'グラフが非連結であることを意味します。各部分の上で一定で、部分ごとに値の異なるベクトルは、どの辺も伸ばさず、値を釣り合わせれば第 1 固有ベクトルと直交するので、固有値 0 をもちます。ゼロ固有値の個数は連結成分の個数に等しくなります。',
 [p('pin','Edge probability inside a community','コミュニティ内の辺の確率',0.1,0.9,0.02,0.5),p('pout','Edge probability across','横断する辺の確率',0,0.6,0.01,0.06),p('seed','Random graph number','ランダムグラフの番号',1,20,1,2),p('cut','Cut position (0 = best sweep cut)','カットの位置（0 = 最良の掃引カット）',0,27,1,0)]),
L('spectral-drawing','3. A graph that draws itself','3. 自分自身を描くグラフ',
 r"""Forget where the nodes are and keep only the edges. Kenneth Hall asked in 1970 where to put the nodes so that joined nodes are close: minimize \(\sum_{i\sim j}\lVert x_i-x_j\rVert^2\). Without a constraint everything collapses to one point, so require the three coordinate vectors to be centered, of unit length and mutually orthogonal.

Try: Choose a graph and slide the relaxation from a random scramble until its shape appears.

The answer is then forced: the coordinates are the eigenvectors \(u_1,u_2,u_3\) of the Laplacian, and the smallest possible energy is \(\lambda_1+\lambda_2+\lambda_3\). Start from a scramble and slide towards that placement. The 60 atoms of a buckyball find their sphere, the dodecahedron its twelve pentagons, a grid opens into a sheet, and the four-dimensional cube shows one of its three-dimensional shadows.""",
 r"""頂点の位置を忘れ、辺だけを残します。1970 年にケネス・ホールは、つながった頂点が近くなるように頂点をどこに置けばよいかを問いました。\(\sum_{i\sim j}\lVert x_i-x_j\rVert^2\) を最小にするのです。制約がなければすべてが 1 点につぶれるので、3 つの座標ベクトルが、重心が原点にあり、長さ 1 で、互いに直交することを要求します。

試す：グラフを選び、でたらめな配置から形が現れるまで、緩和のスライダーを動かしてください。

すると答えは一つに決まります。座標はラプラシアンの固有ベクトル \(u_1,u_2,u_3\) で、可能な最小のエネルギーは \(\lambda_1+\lambda_2+\lambda_3\) です。でたらめな配置から始めて、その配置へ向かって動かしてください。バッキーボールの 60 個の原子は球面を見つけ、正十二面体は 12 個の五角形を見つけ、格子は 1 枚のシートに開き、4 次元立方体はその 3 次元の影の一つを見せます。""",
 [('Least stretching','最小の伸び',r"\begin{aligned}&\min_{X^{\mathsf T}X=I,\ X^{\mathsf T}\mathbf 1=0}\ \sum_{i\sim j}\lVert x_i-x_j\rVert^2\\&\quad=\min\operatorname{tr}\bigl(X^{\mathsf T}LX\bigr)\\&\quad=\lambda_1+\lambda_2+\lambda_3\end{aligned}"),
  ('Place of each node','頂点の位置',r"x_i=\bigl(u_1(i),u_2(i),u_3(i)\bigr)")],
 r'The buckyball has 60 nodes and 90 edges, and \(\lambda_1=0.2434\) three times over, so the minimum energy is \(0.7302\); a random centered orthonormal placement has an energy near 9, twelve times larger. For the dodecahedron \(\lambda_1=3-\sqrt5=0.7639\), again three times. The 6 by 6 grid has \(\lambda_1=\lambda_2=2-2\cos(\pi/6)=0.2679\) and \(\lambda_3=0.5359\), total \(1.0718\). The 4-cube has \(\lambda_1=2\) four times; three of those four eigenvectors give a drawing with energy 6.',
 r'バッキーボールは 60 頂点、90 辺で、\(\lambda_1=0.2434\) が 3 重なので、最小のエネルギーは \(0.7302\) です。重心を原点に置いた正規直交なでたらめな配置のエネルギーは 9 前後で、その 12 倍あります。正十二面体では \(\lambda_1=3-\sqrt5=0.7639\) で、やはり 3 重です。6 × 6 の格子では \(\lambda_1=\lambda_2=2-2\cos(\pi/6)=0.2679\)、\(\lambda_3=0.5359\) で、合計は \(1.0718\) です。4 次元立方体では \(\lambda_1=2\) が 4 重で、その 4 つの固有ベクトルのうち 3 つを使うと、エネルギー 6 の描画になります。',
 r'Between the two ends the coordinates are interpolated and then made centered and orthonormal again, so every intermediate picture obeys the constraint and its energy can be compared with the minimum. The drawing is scaled to fit the view, which does not change its shape. The buckyball and dodecahedron graphs are built from the solids’ vertices, but only their edge lists are used afterwards. When \(\lambda_1\) is repeated the drawing is fixed only up to a rotation.',
 r'両端の間では、座標を補間してから、あらためて重心を原点に移し正規直交にしています。そのため途中のどの図も制約を満たし、エネルギーを最小値と比べられます。描画は画面に収まるように拡大・縮小していますが、形は変わりません。バッキーボールと正十二面体のグラフは立体の頂点から作っていますが、その後は辺のリストだけを使います。\(\lambda_1\) が縮退しているとき、描画は回転を除いてしか決まりません。',
 'Why must the coordinates be constrained before minimizing the edge lengths?','辺の長さを最小にする前に、座標に制約が必要なのはなぜですか？',
 r'Without a constraint the minimum is zero, reached by putting every node at the same point. Requiring each coordinate vector to be orthogonal to the constant vector and of unit length rules that out, and requiring the three to be orthogonal to each other stops them all copying the same eigenvector.',
 r'制約がなければ、すべての頂点を同じ点に置くことで最小値 0 が実現してしまいます。各座標ベクトルが定数ベクトルに直交し長さ 1 であることを要求すればそれを防げ、3 つが互いに直交することを要求すれば、3 つとも同じ固有ベクトルの写しになることを防げます。',
 [c('graph','Graph','グラフ',0,3,1,0,[['Buckyball','バッキーボール'],['Dodecahedron','正十二面体'],['6 × 6 grid','6 × 6 格子'],['4-cube','4 次元立方体']]),p('s',r'Relaxation \(s\)',r'緩和 \(s\)',0,1,0.02,1)])])
