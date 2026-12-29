# Addition by hand: solving linear systems (exec'd by build.py). Labs 1 and 3 are 3D; lab 2 is a table of numbers, so it is flat.
add_expansion('linear-systems','Solving linear systems: row reduction, pivots and rank','連立一次方程式を解く：行基本変形、ピボット、階数',r"""Three coffees and two cakes cost \(19\). One coffee and two cakes cost \(13\). What does a coffee cost? Take the second bill from the first: the cakes cancel, two coffees cost \(6\), and one costs \(3\). That is the whole method of this entry. Combine the equations so that the unknowns disappear one after another.

Done in a fixed order, it is called Gaussian elimination, and it solves any number of equations in any number of unknowns. Only three moves are needed: add a multiple of one equation to another, multiply an equation by a number other than zero, and swap two equations. Each of them can be undone, so none of them changes which numbers solve the system.

The letters never change, so there is no need to write them. Keep the numbers in a table, one row for each equation, with the right sides behind a bar. Working through the table column by column, you find a leading number in most rows, called a pivot. The number of pivots is the rank, and it answers the two questions you can ask about any system. Is there a solution? Is it the only one?

This is worth learning well. Nearly every large computation, from the forces in a bridge to a weather forecast, ends in a system like this, often with millions of unknowns.

The experiments tilt three planes in space until their common point can be read off, step through a table of numbers, and build a target out of three arrows.""",r"""コーヒー 3 杯とケーキ 2 個で \(19\)、コーヒー 1 杯とケーキ 2 個で \(13\) です。コーヒーはいくらでしょうか。1 つ目の代金から 2 つ目の代金を引くとケーキが消え、コーヒー 2 杯で \(6\)、1 杯は \(3\) です。この項目の方法はこれがすべてです。式を組み合わせて、未知数を 1 つずつ消していきます。

これを決まった順序で行うのがガウスの消去法で、式や未知数がいくつあっても解けます。必要な操作は 3 つだけです。ある式の何倍かを別の式に足す、式に \(0\) でない数を掛ける、2 つの式を入れ替える、です。どの操作も元に戻せるので、解はどの操作でも変わりません。

文字はずっと同じなので、書く必要はありません。1 つの式を 1 行として数だけを表に並べ、右辺を縦線の後ろに置きます。列ごとに順に進めると、多くの行に先頭の数が見つかります。これをピボットといいます。ピボットの個数が階数で、どの連立方程式についても 2 つの問いに答えてくれます。解はあるのか。解はただ 1 つか。

これはしっかり身につける価値があります。橋にかかる力から天気予報まで、大きな計算のほとんどは最後にこのような連立方程式になり、未知数が何百万個になることもあります。

ここでの実験では、空間の 3 つの平面を傾けて共通の点を読み取り、数の表を 1 段ずつ変形し、3 本の矢印から目標の点を組み立てます。""",'foundations','Solving one equation in one unknown, and points in space given by three coordinates','未知数が 1 つの方程式の解き方、3 つの座標で表す空間の点','J. Hefferon · Linear Algebra, chapter One: Linear Systems','https://hefferon.net/linearalgebra/',[
L('ls-planes','1. Three planes, and what elimination does to them','1. 3 つの平面と、消去で起こること',
 r"""An equation such as \(x+y+z=1\) is a flat sheet in space: the points whose coordinates fit it form a plane. To solve three equations is to find the points that lie on three sheets at once.

Try: Move the step slider from \(0\) to the end and watch the gold ball. Then switch the third equation to the sum of the first two and slide its right side \(d\).

Two sheets that are not parallel meet along a line, and the third usually cuts that line in one point. Now replace the second equation by the second minus the first. A point that fits both old equations fits the new one, so the new sheet still passes through the line where the first two met. It has swung about that line like a page about the spine of a book. The common point has not moved.

Each step swings one sheet until it runs parallel to one more axis. At the end the three sheets stand square to the axes. Divide each row by its leading number and they read \(x=1\), \(y=1\), \(z=-1\). The solution was there from the start. Elimination turned the sheets until it could be read off.

Two things can go wrong, and you can see both. If the third equation is the sum of the first two on the left side, its sheet runs parallel to the line where they meet. If the right sides add up as well, the sheet contains that line and every point of it is a solution. If they do not, the three sheets close off a tunnel and have no point in common.""",
 r"""\(x+y+z=1\) のような式は、空間の平らな板を表します。座標がこの式に合う点の全体は平面になります。3 つの式を解くとは、3 枚の板の上に同時にある点を探すことです。

試す：段階のスライダーを \(0\) から最後まで動かし、金色の玉を見てください。次に、3 番目の式を「初めの 2 つの和」に切り替え、右辺 \(d\) を動かしてください。

平行でない 2 枚の板は直線で交わり、3 枚目はふつうその直線を 1 点で切ります。ここで 2 番目の式を「2 番目から 1 番目を引いた式」に取り替えます。元の 2 つの式に合う点は新しい式にも合うので、新しい板は、初めの 2 枚が交わっていた直線をやはり通ります。本のページが背のまわりに回るように、板はその直線のまわりに回ったのです。共通の点は動いていません。

1 段ごとに、1 枚の板がもう 1 つの軸と平行になるまで回ります。最後には 3 枚の板が軸に垂直に立ちます。それぞれの行を先頭の数で割れば、\(x=1\)、\(y=1\)、\(z=-1\) と読めます。解は初めからそこにありました。消去は、それが読み取れるところまで板を回したのです。

うまくいかない場合は 2 つあり、どちらも目で見えます。3 番目の式の左辺が初めの 2 つの和なら、その板は 2 枚が交わる直線と平行になります。右辺も和になっていれば、板はその直線を含み、直線の上のすべての点が解です。和になっていなければ、3 枚の板はトンネルを囲み、共通の点はありません。""",
 [('One plane','1 枚の平面',r"a_1x+a_2y+a_3z=d"),
  ('Adding a multiple of a row','ある行の何倍かを足す',r"R_i\;\to\;R_i-m\,R_j"),
  ('The factor that clears a number','数を消すための倍率',r"m=\frac{a_{ij}}{a_{jj}}"),
  ('Nothing in common','共通の点なし',r"0\,x+0\,y+0\,z=c\neq0")],
 r"The system is \(x+y+z=1\), \(x-y+2z=-2\), \(2x+y-z=4\). Taking the first row once from the second and twice from the third leaves \(-2y+z=-3\) and \(-y-3z=2\). Half of the first of these taken from the other gives \(-3.5z=3.5\), so \(z=-1\). Then \(-2y-1=-3\) gives \(y=1\), and \(x=1-1+1=1\).",
 r"連立方程式は \(x+y+z=1\)、\(x-y+2z=-2\)、\(2x+y-z=4\) です。1 行目を 2 行目から 1 倍、3 行目から 2 倍引くと、\(-2y+z=-3\) と \(-y-3z=2\) が残ります。後の式から前の式の半分を引くと \(-3.5z=3.5\) となり、\(z=-1\) です。すると \(-2y-1=-3\) から \(y=1\)、さらに \(x=1-1+1=1\) です。",
 r"The step is safe because it can be undone: add the same multiple back. Multiplying a row by zero cannot be undone, and it would throw an equation away. Replacing two rows at once, each by the other's old version, is also a mistake: change one row at a time. The sheets go on for ever. Only the part inside the cube is drawn, so a common point can lie outside the picture.",
 r"この操作は、同じ倍数を足し戻せば元に戻せるので安全です。行に \(0\) を掛けると元に戻せず、式を 1 つ捨てることになります。2 つの行を、互いの古い行を使って同時に取り替えるのも誤りです。1 行ずつ変えてください。板は限りなく続きます。図に描いているのは立方体の内側だけなので、共通の点が図の外にあることもあります。",
 'Why does the gold point stay where it is during every step?','どの段階でも金色の点が動かないのはなぜですか？',
 r"A point that satisfies both rows satisfies any combination of them, and the old row can be recovered from the new one. So the two systems have exactly the same solutions.",
 r"2 つの行をどちらも満たす点は、その組み合わせも満たします。逆に、新しい行から古い行を取り戻せます。したがって 2 つの連立方程式の解はまったく同じです。",
 [p('k','Step','段階',0,6,.1,0),['dep','Third equation','3 番目の式',0,1,1,0,[['its own','独立な式'],['sum of the first two','初めの 2 つの和']]],p('d',r'Right side \(d\) of the third equation',r'3 番目の式の右辺 \(d\)',-4,6,.5,4)]),
L('ls-reduce','2. The table, its pivots and the free unknowns','2. 数の表、ピボット、自由な未知数',
 r"""Write only the numbers. Then elimination becomes a routine that a machine can carry out, and you can follow it one row at a time.

Try: Choose the chemical equation and step to the end. The column of \(x_4\) then tells you how many molecules of each kind are needed.

Go through the columns from left to right. In each one, look among the rows not yet used for a number that is not zero, and bring that row up if necessary. This is the pivot. Divide its row so that the pivot becomes \(1\), and use it to clear every other number in its column. If all the numbers left in a column are zero, there is no pivot, and you move on to the next column. What you reach in the end is called the reduced row echelon form, and every system has exactly one.

Now read the answer. An unknown whose column has a pivot is fixed by its row. An unknown without a pivot is free: choose it as you like and the others follow. So the number of free unknowns is the number of columns minus the rank.

A row that reads \(0=0\) says that one of the equations repeated what the others had said. A row that reads \(0=1\) says that they contradict each other. There is no third kind of trouble. That is why a linear system has no solution, one solution or infinitely many, and never exactly two.""",
 r"""数だけを書くと、消去は機械にもできる決まった手順になり、1 行ずつ追っていけます。

試す：化学反応式を選び、最後まで進めてください。\(x_4\) の列から、それぞれの分子がいくつ必要かがわかります。

列を左から右へ順に見ていきます。それぞれの列で、まだ使っていない行の中から \(0\) でない数を探し、必要ならその行を上へ移します。これがピボットです。その行を割ってピボットを \(1\) にし、それを使って同じ列のほかの数をすべて消します。残りの数がすべて \(0\) なら、その列にピボットはなく、次の列へ進みます。最後に得られる形を行簡約階段形といい、どの連立方程式にもちょうど 1 つあります。

では答えを読みます。ピボットのある列の未知数は、その行で値が決まります。ピボットのない列の未知数は自由です。好きな値を選べば、ほかの未知数がそれに従います。したがって、自由な未知数の個数は列の数から階数を引いたものです。

\(0=0\) となった行は、式の 1 つがほかの式の繰り返しだったことを表します。\(0=1\) となった行は、式が互いに矛盾していることを表します。これ以外の困ったことは起こりません。だから連立一次方程式の解は、ないか、1 つか、無数にあるかのどれかで、ちょうど 2 つということはありません。""",
 [('The table','数の表',r"\left[\begin{array}{ccc|c}a_{11}&\cdots&a_{1n}&b_1\\\vdots&&\vdots&\vdots\\a_{m1}&\cdots&a_{mn}&b_m\end{array}\right]"),
  ('Rank','階数',r"r=\text{number of pivots}"),
  ('Free unknowns','自由な未知数',r"\text{free}=n-r"),
  ('Solvable exactly when','解がある条件',r"\operatorname{rank}[A]=\operatorname{rank}[A\,|\,b]")],
 r"Burning propane: \(x_1\,\mathrm{C_3H_8}+x_2\,\mathrm{O_2}\to x_3\,\mathrm{CO_2}+x_4\,\mathrm{H_2O}\). Counting atoms gives \(3x_1=x_3\) for carbon, \(8x_1=2x_4\) for hydrogen and \(2x_2=2x_3+x_4\) for oxygen. Three pivots, four unknowns, so one is free. The table ends with \(x_1=\tfrac14x_4\), \(x_2=\tfrac54x_4\), \(x_3=\tfrac34x_4\). Taking \(x_4=4\) gives whole numbers: \(1,5,3,4\).",
 r"プロパンの燃焼は \(x_1\,\mathrm{C_3H_8}+x_2\,\mathrm{O_2}\to x_3\,\mathrm{CO_2}+x_4\,\mathrm{H_2O}\) です。原子を数えると、炭素から \(3x_1=x_3\)、水素から \(8x_1=2x_4\)、酸素から \(2x_2=2x_3+x_4\) となります。ピボットは 3 つ、未知数は 4 つなので、1 つが自由です。表の最後は \(x_1=\tfrac14x_4\)、\(x_2=\tfrac54x_4\)、\(x_3=\tfrac34x_4\) です。\(x_4=4\) とすれば整数になり、\(1,5,3,4\) です。",
 r"Count pivots after the reduction, not before: a table may look full and still have a small rank. Compare the rank with the number of unknowns to see whether a solution is unique, and with the rank of the table including the last column to see whether there is one at all. On a computer, numbers are rounded, so programs choose the largest available number in the column as the pivot. A pivot close to zero would magnify every rounding error.",
 r"ピボットは、変形の前ではなく後で数えます。表が数で埋まっていても、階数は小さいことがあります。解がただ 1 つかどうかは階数と未知数の個数を比べ、解があるかどうかは最後の列も含めた表の階数と比べます。計算機では数が丸められるので、プログラムは列の中で使える最も大きな数をピボットに選びます。\(0\) に近いピボットを使うと、丸め誤差がすべて拡大されるからです。",
 'A system has five unknowns and its table has rank three. What can its solutions look like?','未知数が 5 つで、表の階数が 3 の連立方程式があります。解はどのようになりますか？',
 r"If there is a solution at all, two unknowns can be chosen freely, so there are infinitely many. If the last column adds a pivot, there is none.",
 r"解があるなら、2 つの未知数を自由に選べるので、解は無数にあります。最後の列がピボットを増やすなら、解はありません。",
 [['sys','System','連立方程式',0,3,1,0,[['one solution','解が 1 つ'],['chemical equation','化学反応式'],['road traffic','道路の交通量'],['contradiction','矛盾する式']]],p('k','Step','段階',0,12,1,0)]),
L('ls-columns','3. Reaching a target with three arrows','3. 3 本の矢印で目標に届く',
 r"""Read the same system by columns instead of rows. The unknowns are now amounts: how much of each arrow do you need, laid end to end, to arrive at the point \(b\)?

Try: Slide \(q\) towards \(0\), so that the third arrow sinks into the plane of the other two, and watch how much of it is needed.

The equations \(a_{11}x_1+a_{12}x_2+a_{13}x_3=b_1\) and the two below it say \(x_1a_1+x_2a_2+x_3a_3=b\), where \(a_1,a_2,a_3\) are the columns of the table. As long as the three arrows do not lie in one plane, every point of space can be reached, in exactly one way. The rank is \(3\).

If the third arrow lies in the plane of the first two, it adds no new direction. The rank is \(2\). A target off the plane cannot be reached at all, and that is the row \(0=1\) seen from the other side. A target on the plane can be reached in many ways, because some of the third arrow can always be traded for the other two. That trade is the free unknown.

Between the two cases something happens that matters in practice. When \(q\) is small but not zero there is still exactly one answer, but it uses huge amounts that nearly cancel. A tiny error in \(b\) then changes the answer a great deal. Engineers call such a system ill-conditioned.""",
 r"""同じ連立方程式を、行ではなく列で読んでみます。未知数は量になります。それぞれの矢印をどれだけ使って継ぎ足せば、点 \(b\) に着くでしょうか。

試す：\(q\) を \(0\) に近づけて 3 本目の矢印をほかの 2 本の平面へ沈め、その矢印がどれだけ必要になるかを見てください。

\(a_{11}x_1+a_{12}x_2+a_{13}x_3=b_1\) と、その下の 2 つの式は、\(x_1a_1+x_2a_2+x_3a_3=b\) と同じです。\(a_1,a_2,a_3\) は表の列です。3 本の矢印が 1 つの平面にのっていなければ、空間のどの点にも、ちょうど 1 通りの方法で届きます。階数は \(3\) です。

3 本目の矢印が初めの 2 本の平面にのっていれば、新しい向きは増えません。階数は \(2\) です。平面から外れた目標には決して届きません。これは \(0=1\) の行を別の側から見たものです。平面の上の目標には何通りもの方法で届きます。3 本目の矢印の一部を、いつでもほかの 2 本と交換できるからです。この交換が自由な未知数です。

2 つの場合の間では、実用上大切なことが起こります。\(q\) が小さくても \(0\) でなければ答えはちょうど 1 つですが、ほとんど打ち消し合う大きな量を使うことになります。すると \(b\) のわずかな誤差で答えが大きく変わります。このような連立方程式を悪条件といいます。""",
 [('By columns','列で読む',r"x_1a_1+x_2a_2+x_3a_3=b"),
  ('The third arrow','3 本目の矢印',r"a_3=-\tfrac12a_1+\tfrac12a_2+q\,n"),
  ('How much of it','必要な量',r"x_3=\frac{n\cdot b}{q}"),
  ('The trade when q = 0','q = 0 のときの交換',r"\tfrac12a_1-\tfrac12a_2+a_3=0")],
 r"Take \(a_1=(1.4,0,0)\), \(a_2=(0.4,1.4,0)\) and \(n=(0,0,1)\), with \(q=0.8\) and \(b=(1,1,0.6)\). The height is reached by the third arrow alone: \(x_3=0.6/0.8=0.75\). What is left is \(b-0.75a_3=(1.375,0.475,0)\), so \(x_2=0.475/1.4=0.3393\) and \(x_1=(1.375-0.4\cdot0.3393)/1.4=0.8852\). At \(q=0.05\) the same target needs \(x_3=12\).",
 r"\(a_1=(1.4,0,0)\)、\(a_2=(0.4,1.4,0)\)、\(n=(0,0,1)\)、\(q=0.8\)、\(b=(1,1,0.6)\) とします。高さは 3 本目の矢印だけで決まるので \(x_3=0.6/0.8=0.75\) です。残りは \(b-0.75a_3=(1.375,0.475,0)\) なので、\(x_2=0.475/1.4=0.3393\)、\(x_1=(1.375-0.4\cdot0.3393)/1.4=0.8852\) です。\(q=0.05\) では、同じ目標に \(x_3=12\) が必要です。",
 r"The rank counts directions, not arrows. Three arrows in a plane have rank \(2\), and three arrows along one line have rank \(1\). The rank of the columns always equals the rank of the rows, although the two pictures look so different. And a determinant that is small does not by itself mean trouble: scale all the arrows down and it shrinks, while the angles between them, which are what matter, stay the same.",
 r"階数が数えるのは矢印の本数ではなく向きの数です。1 つの平面にのった 3 本の矢印の階数は \(2\)、1 本の直線にのった 3 本なら \(1\) です。見た目はまったく違いますが、列の階数と行の階数はいつも等しくなります。また、行列式が小さいだけでは悪条件とはいえません。矢印をすべて縮めると行列式は小さくなりますが、大切な互いの角度は変わらないからです。",
 'Why is a target on the plane reached in infinitely many ways when \\(q=0\\)?','\\(q=0\\) のとき、平面の上の目標に無数の方法で届くのはなぜですか？',
 r"The three arrows then satisfy \(\tfrac12a_1-\tfrac12a_2+a_3=0\). Any multiple of this closed loop can be added to one solution without moving the end point.",
 r"このとき 3 本の矢印は \(\tfrac12a_1-\tfrac12a_2+a_3=0\) を満たします。この閉じた輪の何倍を 1 つの解に足しても、終点は動かないからです。",
 [p('q',r'Third arrow out of the plane, \(q\)',r'3 本目の矢印の平面からの高さ \(q\)',-1.2,1.2,.05,.8),p('b1',r'Target \(b_1\)',r'目標 \(b_1\)',-1.5,1.5,.05,1),p('b2',r'Target \(b_2\)',r'目標 \(b_2\)',-1.5,1.5,.05,1),p('b3',r'Target \(b_3\)',r'目標 \(b_3\)',-1.2,1.2,.05,.6)])])
