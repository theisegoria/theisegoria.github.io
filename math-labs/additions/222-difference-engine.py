# Addition by hand: Babbage's difference engine (exec'd by build.py). Lab 1 is 3D.
add_expansion('difference-engine','Babbage’s difference engine: polynomials by repeated addition','バベッジの階差機関：足し算だけで多項式を作る',r"""In the 1820s the mathematical tables that navigators, engineers and astronomers relied on were computed by hand and set in type by hand, and they were full of errors. Charles Babbage designed a machine to do both jobs, built on one fact about polynomials: their differences.

Take the values of a polynomial of degree \(n\) at equally spaced points, subtract neighbors, subtract the differences, and after \(n\) rounds the column is constant. Run that backwards and the whole table follows from addition alone, with no multiplication anywhere.

His Difference Engine No. 2 holds a value and seven differences of 31 digits each in columns of figure wheels, and each turn of its crank adds every column into the one beside it. These experiments crank a three-column engine through Euler’s prime-rich polynomial \(x^2+x+41\), push the method onto functions that are not polynomials to see the error build up, and look at the hardest part of the design, the carrying of tens.""",r"""1820 年代、航海士や技術者や天文学者が頼りにした数表は、手で計算され、手で活字に組まれ、誤りだらけでした。チャールズ・バベッジは、その両方を行う機械を設計しました。土台は、多項式の差分についての一つの事実です。

\(n\) 次の多項式の値を等間隔の点でとり、隣どうしを引き、その差分をさらに引いていくと、\(n\) 回目で列が一定になります。これを逆にたどると、表全体が足し算だけで、掛け算を一度も使わずに得られます。

階差機関 2 号は、値と 7 つの差分をそれぞれ 31 桁で数字車の列に保持し、クランクを回すたびに各列をその隣の列に足し込みます。ここでの実験では、素数を多く生むオイラーの多項式 \(x^2+x+41\) について 3 列のエンジンのクランクを回し、多項式でない関数にこの方法を当てはめて誤差が積み重なる様子を見て、設計で最も難しかった部分である桁の繰り上げを調べます。""",'engineering','Polynomials, sequences and sums, place-value arithmetic, binomial coefficients','多項式、数列と和、位取りの計算、二項係数','Computer History Museum · The Babbage Engine: how it works','https://www.computerhistory.org/babbage/howitworks/',[
L('difference-engine-3d','1. Turning the crank','1. クランクを回す',
 r"""A difference engine is a set of vertical columns of figure wheels, each wheel engraved with the digits 0 to 9 and each column holding one number, units at the bottom. The first column holds the value \(f(x)\) of the table being computed, the next holds its first difference \(\Delta f(x)=f(x+1)-f(x)\), the next the second difference, and so on. For a quadratic such as \(x^2+x+41\) the second difference is the constant 2, so three columns are enough.

Try: Turn it here by dragging the wooden handle and watch the wheels, the warnings and the printed table together.

One cycle of the machine does two additions: the first difference is added into the value, which moves the table on by one row, and the second difference is added into the first, ready for the next row. The order matters: the value must take in the old first difference before the first difference is updated, which is why the engine does the two additions in alternate halves of its cycle.

Each addition happens in two stages. In the first, every wheel of the receiving column turns forward by the digit on the wheel beside it, all places at once; any wheel that passes from 9 back to 0 trips a warning lever. In the second, the warnings are acted on and the next wheel up is advanced by one. Nothing in the machine multiplies, and nothing ever has to be looked up: once the first row of differences is set by hand, the table runs out for as long as the crank is turned.""",
 r"""階差機関は、縦に並んだ数字車の列の集まりです。どの車にも 0 から 9 の数字が刻まれ、各列が一つの数を保持し、一の位がいちばん下です。最初の列は計算する表の値 \(f(x)\) を、次の列はその 1 階差分 \(\Delta f(x)=f(x+1)-f(x)\) を、その次は 2 階差分を、というように保持します。\(x^2+x+41\) のような 2 次式では 2 階差分は定数 2 なので、3 列で足ります。

試す：ここでは木の取っ手をドラッグしてクランクを回し、車と警告と印刷される表をあわせて見てください。

機械の 1 サイクルでは 2 回の足し算を行います。1 階差分を値に足し込んで表を 1 行進め、2 階差分を 1 階差分に足し込んで次の行に備えます。順序が大切です。1 階差分が更新される前に、値が古い 1 階差分を受け取らなければなりません。エンジンが 2 つの足し算をサイクルの前半と後半に分けて行うのはそのためです。

それぞれの足し算は 2 段階で行われます。1 段階目では、受け取る列のどの車も、隣の車の数字だけ、すべての位で同時に進みます。9 から 0 に戻った車は警告レバーを上げます。2 段階目では、その警告に従って一つ上の車を 1 だけ進めます。機械の中には掛け算をするものも、何かを参照するものもありません。差分の最初の行を手で設定すれば、クランクを回す限り表が出てきます。""",
 [('Next value','次の値',r"f(x+1)=f(x)+\Delta f(x)"),
  ('Next first difference','次の 1 階差分',r"\Delta f(x+1)=\Delta f(x)+\Delta^2 f"),
  ('Starting row','最初の行',r"\begin{aligned}&f(x)=x^2+x+41:\\&\ \ f(0)=41,\ \Delta f(0)=2,\ \Delta^2 f=2\end{aligned}")],
 r'Start with 41, 2 and 2 on the columns. The first turn makes \(41+2=43\) and \(2+2=4\); the second \(43+4=47\) and \(4+2=6\); then 53, 61, 71, 83, 97, each found with two additions. Every value up to \(x=39\), where \(f=1601\), is prime. At the fortieth turn the \(f\) column reads \(1601+80=1681=41^2\) and the first difference becomes 82. In the turn from \(x=7\), adding 16 to 97, the units wheel passes 0 on its way from 7 to 3 and the tens wheel passes 0 going from 9 to 0. Both warning levers rise, and the two carries turn the tens wheel to 1 and the hundreds wheel to 1: \(97+16=113\).',
 r'各列に 41、2、2 を置いて始めます。1 回目の回転で \(41+2=43\) と \(2+2=4\) を、2 回目で \(43+4=47\) と \(4+2=6\) を作り、続いて 53、61、71、83、97 が、それぞれ 2 回の足し算で得られます。\(f=1601\) となる \(x=39\) まで、すべての値が素数です。40 回目の回転で \(f\) の列は \(1601+80=1681=41^2\) を示し、1 階差分は 82 になります。\(x=7\) からの回転で 97 に 16 を足すとき、一の位の車は 7 から 3 へ進む途中で 0 を通り、十の位の車は 9 から 0 へ進んで 0 を通ります。2 つの警告レバーが上がり、2 つの繰り上がりが十の位の車を 1 に、百の位の車を 1 に進めて、\(97+16=113\) になります。',
 r'The model is reduced to three columns of four digits; Babbage’s Difference Engine No. 2 has eight columns of 31 digits and tabulates polynomials up to the seventh degree, and it needs several turns of its crank for each cycle rather than one. Its additions to odd and even columns alternate in the two halves of the cycle, as here. The warning levers and the wheel proportions are drawn schematically; the arithmetic is exact.',
 r'模型は 4 桁の 3 列に簡略化しています。バベッジの階差機関 2 号は 31 桁の列を 8 本もち、7 次までの多項式を作表します。また 1 サイクルに 1 回転ではなく、何回かクランクを回す必要があります。奇数列と偶数列への足し算をサイクルの前半と後半で交互に行う点は、ここでと同じです。警告レバーと車の比率は模式的に描いていますが、計算は正確です。',
 r'Why does the engine never need to multiply, even though \(x^2\) contains a product?',r'\(x^2\) は積を含むのに、エンジンが掛け算をまったく必要としないのはなぜですか？',
 r'Going from one row to the next changes \(x^2\) by \(2x+1\), which itself changes by the constant 2. Storing those differences turns every step into additions of numbers already on the columns.',
 r'1 行から次の行へ進むと、\(x^2\) は \(2x+1\) だけ変わり、それ自身は一定の 2 ずつ変わります。これらの差分を保持しておけば、すべてのステップが、すでに列にある数どうしの足し算になります。',
 [p('t','Crank turns','クランクの回転数',0,60,0.01,5),c('poly','Polynomial','多項式',0,2,1,0,[[r'\(x^2+x+41\)',r'\(x^2+x+41\)'],[r'\(x^2\)',r'\(x^2\)'],[r'\(x(x+1)/2\)',r'\(x(x+1)/2\)']])]),
L('forward-differences','2. Finite differences and the error that builds up','2. 有限差分と積み重なる誤差',
 r"""Why does the method work, and what happens when the function is not a polynomial? The difference operator \(\Delta f(x)=f(x+h)-f(x)\) lowers the degree of a polynomial by exactly one, because the leading terms cancel: \(\Delta x^n=nhx^{n-1}+\dots\). After \(n\) applications a polynomial of degree \(n\) has become the constant \(n!\,a_nh^n\), and the next difference is zero. Running the engine forward from the first entries of each column is the same as evaluating Newton’s forward-difference formula, \(f(x_0+mh)=\sum_j\binom{m}{j}\Delta^jf(x_0)\), which for a polynomial stops after \(n+1\) terms and is exact.

Try: Change the function, the number of columns kept and the spacing, and compare the engine’s output with the truth.

Babbage meant the engine for logarithms and trigonometric functions too. They have no last difference, but over a short interval their high differences are tiny, so a polynomial of modest degree matches them closely. The engine, which keeps only so many columns, is then computing that polynomial, and the error is the first term it drops, \(\binom{m}{k+1}\Delta^{k+1}f\), which grows like \(m^{k+1}\) as the run goes on. The cure is to keep the runs short: restart with freshly computed differences every so often, and carry more digits in the columns than the printed table needs.""",
 r"""この方法はなぜうまくいくのでしょうか。また、関数が多項式でないときには何が起こるでしょうか。差分演算子 \(\Delta f(x)=f(x+h)-f(x)\) は、最高次の項が打ち消し合うので、多項式の次数をちょうど 1 だけ下げます：\(\Delta x^n=nhx^{n-1}+\dots\)。\(n\) 回作用させると、\(n\) 次の多項式は定数 \(n!\,a_nh^n\) になり、次の差分はゼロです。各列の最初の値からエンジンを進めることは、ニュートンの前進差分公式 \(f(x_0+mh)=\sum_j\binom{m}{j}\Delta^jf(x_0)\) を計算することと同じで、多項式ではこれが \(n+1\) 項で終わり、正確です。

試す：関数、保持する列の数、間隔を変えて、エンジンの出力と本当の値を比べてください。

バベッジはこのエンジンを対数や三角関数にも使うつもりでした。それらには最後の差分がありませんが、短い区間では高階の差分がとても小さいので、ほどほどの次数の多項式がよく一致します。そのとき、限られた数の列しか保持しないエンジンはその多項式を計算していることになり、誤差は捨てた最初の項 \(\binom{m}{k+1}\Delta^{k+1}f\) で、実行が進むにつれて \(m^{k+1}\) のように増えます。対策は実行を短く保つことです。ときどき新しく計算した差分で始め直し、印刷する表に必要な桁より多くの桁を列に保持します。""",
 [('Forward difference','前進差分',r"\Delta f(x)=f(x+h)-f(x)"),
  ('Last difference of a polynomial','多項式の最後の差分',r"\Delta^n\!\bigl(a_nx^n+\dots\bigr)=n!\,a_nh^n"),
  ("Newton's formula with its error",'ニュートンの公式と誤差',r"\begin{aligned}f(x_0+mh)={}&\sum_{j=0}^{k}\binom{m}{j}\Delta^jf(x_0)\\&{}+\binom{m}{k+1}\Delta^{k+1}f(\xi)\end{aligned}")],
 r'For \(x^3-2x\) with \(h=0.1\) the columns start at \(0,\ -0.199,\ 0.006,\ 0.006\) and the fourth difference is zero, so a four-column engine is exact forever. For \(\sin x\) from \(x_0=0.5\) with \(h=0.05\) and columns up to \(\Delta^3\), twenty steps reach \(x=1.5\) with the engine at 0.97689 against \(\sin1.5=0.99749\), an error of \(-0.0206\); the first neglected term, \(\binom{20}{4}\Delta^4f(x_0)=0.0171\), predicts most of it. Doubling the run to forty steps multiplies the error by about 20, to \(-0.444\).',
 r'\(h=0.1\) の \(x^3-2x\) では、列は \(0,\ -0.199,\ 0.006,\ 0.006\) から始まり、4 階差分はゼロなので、4 列のエンジンはいつまでも正確です。\(x_0=0.5\) から \(h=0.05\) で \(\Delta^3\) までの列をもつ \(\sin x\) では、20 ステップで \(x=1.5\) に達し、エンジンは 0.97689、\(\sin1.5=0.99749\) で、誤差は \(-0.0206\) です。最初に捨てた項 \(\binom{20}{4}\Delta^4f(x_0)=0.0171\) が、その大部分を予測します。実行を 40 ステップに倍にすると、誤差は約 20 倍の \(-0.444\) になります。',
 r'The engine here works in exact real arithmetic, so the error shown is the truncation of Newton’s formula and not rounding; a real engine works in whole numbers of a fixed number of places and adds its own rounding, which also grows with the run. The dashed curve uses the first neglected difference at the starting point; the higher ones are left out.',
 r'ここでのエンジンは正確な実数で計算するので、示している誤差はニュートンの公式の打ち切りによるもので、丸めによるものではありません。実際のエンジンは決まった桁数の整数で計算し、それ自身の丸め誤差を加えます。それも実行とともに増えます。破線の曲線は出発点での最初に捨てた差分を使っていて、それより高い階のものは省いています。',
 'Why is the fourth difference of a cubic exactly zero?','3 次式の 4 階差分がちょうどゼロになるのはなぜですか？',
 r'Each difference lowers the degree by one, so the third difference of a cubic is the constant \(6a_3h^3\), and the difference of a constant is zero.',
 r'差分をとるたびに次数が 1 下がるので、3 次式の 3 階差分は定数 \(6a_3h^3\) で、定数の差分はゼロだからです。',
 [c('fn','Function','関数',0,2,1,1,[[r'\(x^3-2x\)',r'\(x^3-2x\)'],[r'\(\sin x\)',r'\(\sin x\)'],[r'\(\log_{10}x\)',r'\(\log_{10}x\)']]),p('k',r'Last column kept \(k\)',r'保持する最後の列 \(k\)',1,5,1,3),p('h',r'Spacing \(h\)',r'間隔 \(h\)',0.02,0.5,0.01,0.05),p('steps',r'Steps \(m\)',r'ステップ数 \(m\)',5,120,1,20)]),
L('anticipating-carriage','3. The carry: successive and anticipating','3. 繰り上げ：逐次と先回り',
 r"""Adding two numbers digit by digit is easy until a place overflows. On a column of wheels the place-by-place additions can all happen at once, but a carry changes the wheel above it, and if that wheel shows 9 it overflows in turn and must pass the carry further. Adding 1 to 999,999 sends a carry through every place.

Try: Compare the two schemes on a worst case and on random numbers, and see how the number of steps grows with the width of the column.

Done one step at a time, each carry waiting for the one below, the time for an addition grows with the number of digits, and on a 31-digit column the worst case takes 30 steps. Because a machine cycle must allow for the worst case, carrying set the speed of the whole engine, and Babbage worked on it for years. Difference Engine No. 2 makes its carries in sequence, staggering them through the cycle so that each place is ready before the carry from below arrives.

For the Analytical Engine he designed something cleverer, the anticipating carriage: before any carry is made, the mechanism finds every run of nines that a carry will pass through, and all the carries are made in one step. It is the same idea as the carry look-ahead adder in every modern processor, which computes from the digits alone, before any carry exists, which places will receive one.""",
 r"""2 つの数を 1 桁ずつ足すのは、ある位があふれるまでは簡単です。車の列では、各位の足し算はすべて同時に行えますが、繰り上がりは一つ上の車を変え、その車が 9 を示していれば、それもあふれて繰り上がりをさらに先へ送らなければなりません。999,999 に 1 を足すと、繰り上がりはすべての位を通ります。

試す：最悪の場合とでたらめな数で 2 つの方式を比べ、ステップ数が列の幅とともにどう増えるかを見てください。

1 ステップずつ、各繰り上がりが下からの繰り上がりを待って行うと、足し算にかかる時間は桁数とともに増え、31 桁の列では最悪の場合 30 ステップかかります。機械の 1 サイクルは最悪の場合に備えなければならないので、繰り上げがエンジン全体の速さを決め、バベッジは何年もそれに取り組みました。階差機関 2 号は繰り上げを順に行い、サイクルの中でずらして、下からの繰り上がりが届く前に各位の準備ができているようにしています。

解析機関のために、彼はもっと巧妙なもの、先回り繰り上げを設計しました。繰り上げを行う前に、繰り上がりが通り抜ける 9 の並びをすべて見つけ、すべての繰り上がりを 1 ステップで行う仕組みです。これは、現代のあらゆるプロセッサにある桁上げ先見加算器と同じ考えで、繰り上がりが生じる前に、数字だけからどの位が繰り上がりを受け取るかを計算します。""",
 [('Carry into the next place','次の位への繰り上がり',r"c_{i+1}=g_i\lor\bigl(p_i\land c_i\bigr)"),
  ('Places that make or pass a carry','繰り上がりを生む位と通す位',r"\begin{aligned}g_i&=[a_i+b_i\ge10]\\p_i&=[a_i+b_i=9]\end{aligned}"),
  ('Steps, one carry at a time','逐次の繰り上げのステップ数',r"\begin{aligned}&t_{\rm successive}\\&\quad=\max(\text{run of }p_i\text{ reached by a carry})\end{aligned}"),
  ('Steps, anticipating','先回り繰り上げのステップ数',r"t_{\rm anticipating}=1")],
 r'For \(999\,999\,999\,999+1\) on a 12-digit column the units wheel overflows at once, and each of the eleven nines above it overflows only when its carry arrives: successive carriage takes 11 steps, anticipating carriage 1. On 31 digits the worst case is 30 steps against 1. For random 31-digit numbers successive carriage needs only 1.9 steps on average, because a carry passes through a place only when its digits sum to exactly 9, which happens one time in ten.',
 r'12 桁の列で \(999\,999\,999\,999+1\) を計算すると、一の位の車はすぐにあふれ、その上の 11 個の 9 はそれぞれ繰り上がりが届いたときに初めてあふれます。逐次繰り上げでは 11 ステップ、先回り繰り上げでは 1 ステップです。31 桁では、最悪の場合 30 ステップに対して 1 ステップです。でたらめな 31 桁の数では、逐次繰り上げに必要なのは平均 1.9 ステップだけです。繰り上がりがある位を通り抜けるのは、その位の数字の和がちょうど 9 のときだけで、それは 10 回に 1 回しか起こらないからです。',
 r'Steps are counted in carry operations, each of which can act on any number of places at once; the real engines spend a fixed part of every cycle on carrying, which is why the worst case matters. The description of Difference Engine No. 2’s staggered carriage is simplified to the timing argument. The average for random numbers is computed from a fixed sample of 600 additions.',
 r'ステップは繰り上げの操作の回数で数えていて、各操作はいくつの位にでも同時に作用できます。実際のエンジンはどのサイクルでも決まった時間を繰り上げに使うので、最悪の場合が重要です。階差機関 2 号のずらした繰り上げの説明は、時間についての議論に簡略化しています。でたらめな数での平均は、600 回の足し算からなる決まった標本から計算しています。',
 'Why does adding 1 to a long row of nines take the longest with successive carriage?','9 の長い並びに 1 を足すと、逐次繰り上げで最も時間がかかるのはなぜですか？',
 r'Each nine overflows only after the carry from the place below has arrived, so the carries cannot be made together: they pass up the column one place per step.',
 r'それぞれの 9 は、下の位からの繰り上がりが届いた後で初めてあふれるので、繰り上げを同時に行えません。繰り上がりは 1 ステップに 1 桁ずつ列を上がっていきます。',
 [p('N',r'Digits \(N\)',r'桁数 \(N\)',4,31,1,12),c('mode','Numbers','数',0,2,1,0,[['A row of nines plus one','9 の並びに 1'],['Random digits','でたらめな数字'],['A run of nines inside','中に 9 の並び']]),p('seed','Sample','標本',0,20,1,3)])])
