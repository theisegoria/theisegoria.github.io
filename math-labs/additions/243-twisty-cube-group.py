# Addition by hand: the 3x3x3 twisty cube as a group (exec'd by build.py). All three labs are 3D.
add_expansion('twisty-cube-group','The 3×3×3 twisty cube: a group you can hold','3×3×3 の回転パズル：手で触れる群',r"""A cube of 26 small blocks whose six faces can turn looks like a toy, and it is also a group. The elements are the changes that turning can produce. Doing one after another is the product, doing nothing is the identity, and every sequence of turns can be undone. Six quarter turns, named U, D, L, R, F and B after the faces, generate all of it.

The group is finite but enormous: it has \(43{,}252{,}003{,}274{,}489{,}856{,}000\) elements, about \(4.3\times10^{19}\). Yet one short word of turns, repeated, always comes back to the start, and rarely after many steps. The reason is that a word only shuffles the 8 corners and 12 edges among themselves, and a shuffle is a set of separate cycles, each with its own period.

The same picture shows what turning cannot do. A cube that has been taken apart and put back at random is solvable only one time in twelve. Three small sums, over the twists of the corners, the flips of the edges and the parity of the shuffle, are left alone by every turn, and they tell the twelve cases apart.

Finally, the group is far from commutative, and that is what makes solving possible. If two sequences move sets of blocks that barely overlap, doing both and then undoing both changes only a few blocks. Almost every practical solving method is built from such commutators.

The experiments run words until their clocks agree, pull out a corner and twist it, and light up two overlapping sets of blocks while a commutator puts nearly everything back.""",r"""26 個の小さなブロックでできた、6 つの面が回る立方体。おもちゃに見えますが、これは群でもあります。元は、回すことで生じる変化です。続けて行うことが積、何もしないことが単位元で、どんな手順も必ず元に戻せます。面の名前をとった U・D・L・R・F・B の 6 つの 4 分の 1 回転が、全体を生成します。

この群は有限ですが巨大で、\(43{,}252{,}003{,}274{,}489{,}856{,}000\) 個、およそ \(4.3\times10^{19}\) 個の元をもちます。それでも、1 つの短い語を繰り返せば必ず最初に戻り、それほど多くの回数はかかりません。語は 8 個の頂点と 12 個の辺をそれぞれの中で入れ替えるだけで、入れ替えはいくつかの独立した巡回に分かれ、それぞれが自分の周期をもつからです。

同じ見方から、回すだけではできないこともわかります。分解してでたらめに組み直した立方体が解けるのは、12 回に 1 回だけです。頂点のねじれ、辺の反転、入れ替えの偶奇という 3 つの量は、どの回転でも変わらず、12 通りの場合を区別します。

最後に、この群は可換からほど遠く、だからこそ解くことができます。ほとんど重ならないブロックの集まりを動かす 2 つの手順があるとき、両方を行ってから両方を取り消すと、ごく少数のブロックだけが変わります。実際に使われる解法のほとんどは、このような交換子から作られています。

実験では、語を繰り返して時計がそろうのを待ち、頂点を引き抜いてねじり、重なり合う 2 つの集まりを光らせて、交換子がほとんどすべてを元に戻す様子を見ます。""",'foundations','Group theory: products, inverses and the order of an element; permutations and cycle notation; group actions; arithmetic modulo 2 and 3','群論（積・逆元・元の位数）、置換と巡回表示、群作用、2 と 3 を法とする計算','T. Rokicki, H. Kociemba, M. Davidson, J. Dethridge · God\'s Number is 20 (cube20.org)','https://cube20.org/',[
L('tc-moves','1. Words, cycles and orders','1. 語・巡回・位数',
 r"""Write a word such as R U: turn the right face a quarter clockwise, then the top face. Repeat it, and the cube falls into apparent chaos. Keep going, and it always comes back, in this case after exactly 105 repetitions.

Try: Press Play and wait for every hand to point up, or drag the blocks to make a word of your own.

A word moves each corner to a corner's place and each edge to an edge's place. Follow one block from place to place and it must eventually return, so the blocks split into cycles. A cycle of \(\ell\) blocks brings each of them home after \(\ell\) repetitions.

Home is not enough, though. A corner may come back twisted by a third of a turn, and then the cycle has to run three times before it is truly restored. An edge may come back flipped, and then it takes two. Each cycle is therefore a clock whose period is \(\ell\), \(2\ell\) or \(3\ell\).

The clocks run independently, and the cube is solved when they all read zero together. That first happens after the least common multiple of the periods, which is the order of the word. No element of this group has an order above 1260, and the last word on the list reaches it: tiny against \(4.3\times10^{19}\) positions, so repeating one word visits almost none of them.""",
 r"""R U のような語を考えます。右の面を時計回りに 4 分の 1、次に上の面を回すという意味です。これを繰り返すと立方体はでたらめに見える状態になりますが、続ければ必ず元に戻ります。この語ではちょうど 105 回目です。

試す：再生を押してすべての針が真上を向くのを待つか、ブロックをドラッグして自分の語を作ってください。

語は、頂点を頂点の場所へ、辺を辺の場所へ移します。1 つのブロックを追っていくと、いつか必ず出発点に戻るので、ブロックはいくつかの巡回に分かれます。\(\ell\) 個の巡回は、\(\ell\) 回の繰り返しで全員を元の場所に戻します。

しかし、場所が戻るだけでは足りません。頂点は 3 分の 1 回転ねじれて戻ることがあり、そのときは巡回を 3 度行わないと本当には戻りません。辺は裏返って戻ることがあり、そのときは 2 度必要です。つまり、それぞれの巡回は周期が \(\ell\)、\(2\ell\)、\(3\ell\) のどれかの時計です。

時計は互いに独立に進み、すべてが同時に 0 を指すと立方体は完成形に戻ります。それが初めて起こるのは周期の最小公倍数の回数で、これが語の位数です。この群に位数が 1260 を超える元はなく、一覧の最後の語がその値に達します。\(4.3\times10^{19}\) 個の配置に比べればごくわずかで、1 つの語を繰り返しても、ほとんどの配置は訪れません。""",
 [('A word and its inverse','語とその逆',r"(XY)^{-1}=Y^{-1}X^{-1}"),
  ('Period of a corner cycle','頂点の巡回の周期',r"T\in\{\ell,\ 3\ell\}"),
  ('Period of an edge cycle','辺の巡回の周期',r"T\in\{\ell,\ 2\ell\}"),
  ('Order of the word','語の位数',r"\operatorname{ord}(W)=\mathrm{lcm}(T_1,T_2,\dots)"),
  ('Size of the group','群の大きさ',r"|G|=\frac{8!\cdot3^8\cdot12!\cdot2^{12}}{12}")],
 r"R U moves seven edges in one cycle of period 7. Five corners form a cycle that returns twisted, so its period is \(5\cdot3=15\), and one more corner turns on the spot with period 3. The order is \(\mathrm{lcm}(7,15,3)=105\). After 35 repetitions all the edges are home, since \(35=5\cdot7\), and the corners are in place but twisted.",
 r"R U は 7 個の辺を周期 7 の 1 つの巡回で動かします。5 個の頂点はねじれて戻る巡回を作るので周期は \(5\cdot3=15\)、もう 1 つの頂点はその場で回り、周期は 3 です。位数は \(\mathrm{lcm}(7,15,3)=105\) です。35 回目には \(35=5\cdot7\) なので辺はすべて戻り、頂点は場所だけ戻ってねじれています。",
 r"The word is read from left to right, as a player reads it. Many books write products of permutations from right to left, which gives the same orders but other cycles. Centers never leave their places under face turns; that they may spin on the spot is not counted, because the discs do not show it.",
 r"語は、手順を読むときと同じく左から右へ読みます。置換の積を右から左へ書く本も多く、位数は同じですが巡回の並びは変わります。面を回しても中心の場所は変わりません。中心がその場で回ることは、丸い印では見えないので数えていません。",
 'A word has one corner cycle of length 4 that returns twisted and one edge cycle of length 5 that returns unflipped. What is its order?','ある語は、ねじれて戻る長さ 4 の頂点の巡回と、反転せずに戻る長さ 5 の辺の巡回をもちます。位数はいくつですか？',
 r"The periods are \(4\cdot3=12\) and \(5\), so the order is \(\mathrm{lcm}(12,5)=60\).",
 r"周期は \(4\cdot3=12\) と \(5\) なので、位数は \(\mathrm{lcm}(12,5)=60\) です。",
 [c('word','Word','語',0,5,1,1,[[r'\(\mathrm{R}\)',r'\(\mathrm{R}\)'],[r'\(\mathrm{R\,U}\)',r'\(\mathrm{R\,U}\)'],[r'\(\mathrm{R\,U\,R^{\prime}\,U^{\prime}}\)',r'\(\mathrm{R\,U\,R^{\prime}\,U^{\prime}}\)'],[r'\(\mathrm{R2\,U2}\)',r'\(\mathrm{R2\,U2}\)'],[r'\(\mathrm{R\,U2\,D^{\prime}\,B\,D^{\prime}}\)',r'\(\mathrm{R\,U2\,D^{\prime}\,B\,D^{\prime}}\)'],['Your own','自分の語']]),p('k',r'Repetitions \(k\)',r'繰り返しの回数 \(k\)',0,1260,1,35)]),
L('tc-invariants','2. What cannot be done','2. できないこと',
 r"""Pull one corner out of a solved cube, turn it by a third, and push it back. Nothing looks badly wrong, just three discs out of place. Yet no sequence of turns, however long, will ever repair it. How can anyone be sure, with \(4.3\times10^{19}\) positions to try?

Try: Press Play with one corner twisted, then change the number of scrambling turns and watch which room the cube is in.

Give each corner a number: 0 if its U or D color faces up or down, otherwise 1 or 2 for the thirds by which it is twisted. A quarter turn of R twists four corners, two by one third and two by two thirds, and the total changes by \(1+1+2+2=6\), a multiple of 3. The other faces do the same or change nothing. So the sum modulo 3 never moves, and a single twisted corner has sum 1 or 2.

Edges obey the same rule modulo 2: each turn flips four of them or none. The third quantity is parity. A quarter turn is a 4-cycle of corners and a 4-cycle of edges, both odd, so the two parities change together and always agree. Swapping just two blocks would break the agreement.

Taking the cube apart, there are \(8!\cdot3^8\cdot12!\cdot2^{12}\) ways to put it together. The three quantities split them into \(3\cdot2\cdot2=12\) rooms of equal size, and turning never opens a door. Within a room everything can be reached, and at most 20 face turns are needed to solve any solvable position.""",
 r"""完成した立方体から頂点を 1 つ引き抜き、3 分の 1 回して押し戻します。丸い印が 3 つずれているだけで、大きく崩れたようには見えません。それでも、どれほど長い手順で回しても、決して直りません。試すべき配置は \(4.3\times10^{19}\) 個もあるのに、なぜ言い切れるのでしょうか。

試す：頂点を 1 つねじった状態で再生し、次に崩す回数を変えて、立方体がどの部屋にいるかを見てください。

頂点ごとに数をつけます。U か D の色が上か下を向いていれば 0、そうでなければねじれた分だけ 1 か 2 です。R の 4 分の 1 回転は 4 つの頂点を、2 つは 3 分の 1、2 つは 3 分の 2 だけねじるので、合計の変化は \(1+1+2+2=6\) で 3 の倍数です。ほかの面も同じか、何も変えません。だから和を 3 で割った余りは動かず、1 つだけねじれた頂点の和は 1 か 2 です。

辺も 2 を法として同じ規則に従います。どの回転も 4 つを反転させるか、1 つも反転させません。3 つ目の量は偶奇です。4 分の 1 回転は頂点の長さ 4 の巡回と辺の長さ 4 の巡回で、どちらも奇置換なので、2 つの偶奇は同時に変わり、いつも一致します。ブロックを 2 つだけ入れ替えると、この一致が破れます。

分解して組み立てる方法は \(8!\cdot3^8\cdot12!\cdot2^{12}\) 通りあります。3 つの量はこれを同じ大きさの \(3\cdot2\cdot2=12\) の部屋に分け、回しても扉は開きません。1 つの部屋の中ならどこへでも行けて、解ける配置は 20 手以内で必ず完成します。""",
 [('Corner twists','頂点のねじれ',r"\sum_{i=1}^{8}t_i\equiv0\pmod 3"),
  ('Edge flips','辺の反転',r"\sum_{j=1}^{12}f_j\equiv0\pmod 2"),
  ('Parity of corners and edges','頂点と辺の偶奇',r"\operatorname{sgn}\sigma_c=\operatorname{sgn}\sigma_e"),
  ('Rooms','部屋の数',r"3\cdot2\cdot2=12")],
 r"All assemblies: \(8!\cdot3^8\cdot12!\cdot2^{12}\approx5.19\times10^{20}\). Divide by 12 for one room: \(4.33\times10^{19}\), the order of the group. A cube put together blindly is therefore solvable with probability \(1/12\approx8.3\%\).",
 r"組み立て方の総数は \(8!\cdot3^8\cdot12!\cdot2^{12}\approx5.19\times10^{20}\) です。12 で割った 1 部屋分が \(4.33\times10^{19}\) で、群の位数になります。だから目をつぶって組み立てた立方体が解ける確率は \(1/12\approx8.3\%\) です。",
 r"The number given to a single corner or edge depends on which color is used as the reference, and turning a different face may count differently. Only the sums modulo 3 and 2 are free of that choice. The blocks here are held by magnets so that they can be lifted straight out; the plastic mechanism of a shop-bought cube is different inside, but its group is the same.",
 r"1 つの頂点や辺につける数は、どの色を基準にするかで変わります。その選び方によらないのは、3 と 2 を法とする和だけです。ここのブロックはまっすぐ引き抜けるように磁石でつないであります。市販の樹脂製のものとは内部の仕組みが違いますが、群は同じです。",
 'Two corners of a solved cube are twisted by hand, one a third clockwise and one a third counterclockwise. Can the cube be solved by turning?','完成した立方体の頂点を 2 つ、手で 1 つは時計回り、もう 1 つは反時計回りに 3 分の 1 ねじりました。回すだけで完成形に戻せますか？',
 r"Yes. The twists are 1 and 2, with sum \(3\equiv0\), no edge is flipped and nothing is permuted. All three quantities are zero, so the position is in the solvable room.",
 r"戻せます。ねじれは 1 と 2 で、和は \(3\equiv0\) です。辺の反転も入れ替えもありません。3 つの量がすべて 0 なので、解ける部屋にいます。",
 [p('s','Hand move (%): out, change, back in','手の操作（%）：抜く・変える・戻す',0,100,1,50),c('tw','Twist one corner','頂点を 1 つねじる',0,2,1,1,[['No','しない'],['1 third','3 分の 1'],['2 thirds','3 分の 2']]),c('fl','Flip one edge','辺を 1 つ反転',0,1,1,0,[['No','しない'],['Yes','する']]),c('sw','Swap two edges','辺を 2 つ交換',0,1,1,0,[['No','しない'],['Yes','する']]),p('scr','Scrambling turns first','先に崩す回数',0,20,1,0)]),
L('tc-commutators','3. Commutators: moves that touch almost nothing','3. 交換子：ほとんど何も動かさない手順',
 r"""Near the end of a solution almost everything is right, and every turn spoils eight blocks at once. What is needed is a sequence that moves two or three blocks and leaves the rest exactly as it was. Commutators make them to order.

Try: Choose the second pair, press Play and count the blocks that step out at the end.

Take two sequences \(X\) and \(Y\) and perform \(X\), then \(Y\), then undo \(X\), then undo \(Y\). If the order did not matter, everything would cancel. It fails to cancel only where the two interfere.

Think of one block. If \(X\) moves it and \(Y\) never touches it on the way, then undoing \(X\) brings it straight back. The same holds with the roles exchanged. Trouble needs a block that both of them move, or one that is carried into the overlap. So the blocks disturbed are at most three times as many as the blocks in the overlap.

When exactly one block is shared, the bound is sharp: the commutator is a cycle of three blocks and nothing else. The second pair arranges this by dressing up a turn of D, as R' D' R, so that its eight blocks meet the U layer in a single corner. The third pair does the same for edges with the middle layer E. In the wider subject the same construction measures how far a group is from being commutative.""",
 r"""完成が近づくと、ほとんどのブロックは正しい場所にあり、1 回まわすたびに 8 個が崩れます。必要なのは、2、3 個だけを動かして、残りをそのまま保つ手順です。交換子はそれを注文どおりに作ってくれます。

試す：2 番目の組を選んで再生を押し、最後に飛び出すブロックを数えてください。

2 つの手順 \(X\) と \(Y\) をとり、\(X\)、\(Y\)、\(X\) の取り消し、\(Y\) の取り消しの順に行います。順序が関係なければ、すべて打ち消し合うはずです。打ち消し合わないのは、2 つが干渉するところだけです。

1 つのブロックを考えます。\(X\) が動かし、途中で \(Y\) がそれに触れなければ、\(X\) を取り消すとまっすぐ戻ります。役割を入れ替えても同じです。問題が起こるのは、両方が動かすブロックか、重なりの中へ運び込まれるブロックだけです。だから乱されるブロックは、重なりにあるブロックの高々 3 倍です。

共有するブロックがちょうど 1 つのとき、この上限が実現します。交換子は 3 個のブロックの巡回になり、ほかには何も起こりません。2 番目の組は、D の回転を R' D' R と着替えさせて、動かす 8 個が U の層と 1 つの頂点だけで出会うようにしています。3 番目の組は、中央の層 E を使って辺で同じことをします。より広い理論では、この同じ構成が、群が可換からどれだけ離れているかを測ります。""",
 [('Commutator','交換子',r"[X,Y]=X\,Y\,X^{-1}\,Y^{-1}"),
  ('What it can move','動かしうるもの',r"\begin{aligned}&|\operatorname{supp}[X,Y]|\\&\quad\le3\,|\operatorname{supp}X\cap\operatorname{supp}Y|\end{aligned}"),
  ('One shared block','共有が 1 つのとき',r"[X,Y]=(a\ b\ c)"),
  ('Commuting','可換のとき',r"[X,Y]=1\iff XY=YX")],
 r"For \(X=\) R and \(Y=\) U the overlap is two corners and one edge, so at most \(3\cdot3=9\) blocks can be disturbed. In fact 7 are: three edges in a cycle and four corners in two twisted swaps. That word therefore has order \(\mathrm{lcm}(3,6)=6\), as the first experiment shows.",
 r"\(X=\) R、\(Y=\) U では、重なりは頂点 2 個と辺 1 個なので、乱されるブロックは高々 \(3\cdot3=9\) 個です。実際には 7 個で、辺 3 個の巡回と、頂点 4 個のねじれを伴う 2 組の入れ替えです。だからこの語の位数は \(\mathrm{lcm}(3,6)=6\) で、1 つ目の実験の結果と一致します。",
 r"The bound counts blocks that are moved or turned. A small overlap makes the commutator small, but a large overlap does not force it to be large. Turning the middle layer E carries four centers with it; here every such turn is undone, so the centers come home.",
 r"この上限は、動いたブロックと向きの変わったブロックを数えています。重なりが小さければ交換子も小さくなりますが、重なりが大きいからといって大きくなるとは限りません。中央の層 E を回すと 4 つの中心も動きますが、ここでは必ず取り消されるので、中心は元に戻ります。",
 r'Why is \([X,Y]\) always an even permutation of the corners, whatever \(X\) and \(Y\) are?',r'\(X\) と \(Y\) が何であっても、\([X,Y]\) が頂点についていつも偶置換になるのはなぜですか？',
 r"The sign is multiplicative and an element and its inverse have the same sign. So \(\operatorname{sgn}[X,Y]=\operatorname{sgn}(X)^2\operatorname{sgn}(Y)^2=1\). This is why three blocks can be cycled but two can never be swapped alone.",
 r"符号は積を保ち、元とその逆元の符号は等しいので、\(\operatorname{sgn}[X,Y]=\operatorname{sgn}(X)^2\operatorname{sgn}(Y)^2=1\) です。3 個を巡回させることはできても、2 個だけを入れ替えることはできない理由がここにあります。",
 [c('pair',r'Pair \(X\), \(Y\)',r'組 \(X\)、\(Y\)',0,3,1,1,[[r'\(\mathrm{R},\ \mathrm{U}\)',r'\(\mathrm{R},\ \mathrm{U}\)'],[r'\(\mathrm{R^{\prime}\,D^{\prime}\,R},\ \mathrm{U}\)',r'\(\mathrm{R^{\prime}\,D^{\prime}\,R},\ \mathrm{U}\)'],[r'\(\mathrm{R\,E\,R^{\prime}},\ \mathrm{U}\)',r'\(\mathrm{R\,E\,R^{\prime}},\ \mathrm{U}\)'],[r'\(\mathrm{F},\ \mathrm{B}\)',r'\(\mathrm{F},\ \mathrm{B}\)']]),p('t','Progress through the four parts','4 つの操作の進み具合',0,4,0.02,1.18)])])
