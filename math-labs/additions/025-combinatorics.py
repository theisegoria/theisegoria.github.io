# Addition by hand: combinatorics (exec'd by build.py after batch-six.py).
extra_sources['partitions-glaisher']=('George E. Andrews · The Theory of Partitions (Cambridge University Press, 1998), ch. 1','https://doi.org/10.1017/CBO9780511608650')
extra_sources['catalan-objects']=('Richard P. Stanley · Catalan Numbers (Cambridge University Press, 2015)','https://doi.org/10.1017/CBO9781139871495')
add_expansion('combinatorics','Combinatorics: counting by building','組合せ論：組み立てて数える','The cleanest way to show that two collections have the same size is to turn one into the other, piece by piece. A partition into odd parts becomes a partition into distinct parts by merging equal pieces; a mountain range of up and down steps becomes a tree and then a triangulated polygon. And once a count is packed into a generating function, the function’s nearest singularity in the complex plane says how fast the count grows.','二つの集まりが同じ大きさであることを示す最もすっきりした方法は、一方を他方へ一つずつ作り替えることです。奇数の部分への分割は、等しい部分を合わせることで相異なる部分への分割になります。上りと下りの歩みでできた山並みは木になり、さらに三角形分割した多角形になります。そして個数を母関数に詰め込めば、複素平面でその関数に最も近い特異点が、個数の増え方を教えてくれます。','foundations','Elementary counting, number theory and power series','初歩的な数え上げ、数論、べき級数','Philippe Flajolet and Robert Sedgewick · Analytic Combinatorics (Cambridge University Press, 2009)','https://algo.inria.fr/flajolet/Publications/book.pdf',[
L('partitions-glaisher','1. Odd parts and distinct parts','1. 奇数の部分と相異なる部分',
 r"""A partition of n writes it as a sum of positive integers, ignoring order. Euler proved that the partitions of n into odd parts are exactly as many as those into distinct parts: for n = 6 there are four of each, 5+1, 3+3, 3+1+1+1 and 1+1+1+1+1+1 against 6, 5+1, 4+2 and 3+2+1.

Try: Press Play to watch the merges, step through the partitions with the slider, and drag n on the count chart.

Glaisher’s bijection makes this visible. Take a partition into odd parts and, whenever two parts are equal, merge them into one part twice as long. Merging never changes the sum or the odd part of a row, so it ends at a partition into distinct parts in which each odd number o has split its multiplicity into powers of two.""",
 r"""n の分割とは、順序を無視して n を正の整数の和に書くことです。オイラーは、n の奇数の部分への分割と相異なる部分への分割がちょうど同じ数だけあることを証明しました。n = 6 では、5+1、3+3、3+1+1+1、1+1+1+1+1+1 と、6、5+1、4+2、3+2+1 がそれぞれ四つずつあります。

試す：再生を押して合併を見て、スライダーで分割を順に選び、個数のグラフで n をドラッグしてください。

グレイシャーの全単射はこれを目に見える形にします。奇数の部分への分割をとり、等しい部分が二つあればそれを長さが二倍の一つの部分に合わせます。合わせても和も行の奇数の部分も変わらないので、最後は相異なる部分への分割に行き着き、そこでは各奇数 o がその個数を 2 のべきに分けています。""",
 [("Euler's identity",'オイラーの恒等式',r"\begin{aligned}\prod_{k\ge1}(1+x^k)&=\prod_{k\ge1}\frac{1-x^{2k}}{1-x^k}\\&=\prod_{k\ge1}\frac{1}{1-x^{2k-1}}\end{aligned}"),
  ("Glaisher's bijection",'グレイシャーの全単射',r"m=\sum_j 2^{\,j}\ \Rightarrow\ o^{\,m}\ \mapsto\ \{o\cdot2^{\,j}\}")],
 r'Take \(n=12\) and the odd partition \(3+3+3+1+1+1\). Two 1s merge into a 2, giving \(3+3+3+2+1\); two 3s merge into a 6, giving \(6+3+2+1\), whose parts are distinct. In binary the three 3s became \(3=2+1\) copies, that is \(3\cdot2+3\cdot1\), and the three 1s became \(1\cdot2+1\cdot1\). Reading backwards, \(6=3\cdot2^1\) splits into two 3s and \(2=1\cdot2^1\) into two 1s, which recovers the start. There are 15 partitions of 12 of each kind, against \(p(12)=77\) in all.',
 r'\(n=12\) と奇数への分割 \(3+3+3+1+1+1\) をとります。1 が二つ合わさって 2 になり \(3+3+3+2+1\)、3 が二つ合わさって 6 になり \(6+3+2+1\) となって、部分は相異なります。二進法で見ると、三つの 3 は \(3=2+1\) 個、つまり \(3\cdot2+3\cdot1\) に、三つの 1 は \(1\cdot2+1\cdot1\) になりました。逆に読むと \(6=3\cdot2^1\) は二つの 3 に、\(2=1\cdot2^1\) は二つの 1 に分かれ、最初に戻ります。12 の分割はどちらの種類も 15 個あり、分割全体では \(p(12)=77\) 個です。',
 r'The order in which equal parts are merged does not matter: whatever the order, the multiplicity of each odd part ends up written in binary, and binary expansions are unique. That is why the process is a function at all. The generating-function proof on the formula line is shorter but explains less; the bijection says which partition goes to which. The count chart stops at 24 because listing every partition of larger n would be slow, not because anything changes.',
 r'等しい部分を合わせる順序は結果に影響しません。どの順序でも各奇数の個数は最後に二進法で書かれ、二進展開は一通りだからです。そもそもこの手続きが関数になるのはそのためです。式の行にある母関数による証明は短いですが、説明する内容は少なく、全単射はどの分割がどの分割に移るかを教えてくれます。個数のグラフが 24 で止まっているのは、それより大きな n ですべての分割を並べると遅いからで、何かが変わるからではありません。',
 'Why does every partition into distinct parts come from exactly one partition into odd parts?','なぜ相異なる部分への分割はどれも、ちょうど一つの奇数の部分への分割から来るのですか？',
 r'Every positive integer is uniquely \(o\cdot2^j\) with \(o\) odd. Splitting each distinct part \(o\cdot2^j\) into \(2^j\) copies of \(o\) gives a partition into odd parts with the same sum, and merging that back reproduces the distinct parts, because distinct powers of two in the same odd class are exactly the binary digits of the multiplicity. Two maps that undo each other are bijections.',
 r'正の整数はどれも、\(o\) を奇数として \(o\cdot2^j\) と一通りに書けます。相異なる部分 \(o\cdot2^j\) をそれぞれ \(2^j\) 個の \(o\) に分けると、和が同じ奇数の部分への分割が得られます。それを合わせ直すと元の相異なる部分に戻ります。同じ奇数の類の中で相異なる 2 のべきは、ちょうど個数の二進法の各桁だからです。互いに打ち消し合う二つの写像は全単射です。',
 [p('n','n','n',3,24,1,12),p('k','Partition number','分割の番号',1,150,1,12)]),
L('catalan-objects','2. Catalan objects in lockstep','2. そろって動くカタラン対象',
 r"""The Catalan numbers 1, 1, 2, 5, 14, 42, 132, 429 count more than two hundred kinds of objects, and the reason is always a decomposition into two smaller objects of the same kind. A Dyck path, a walk of n up steps and n down steps that never goes below its start, splits at its first return to the axis into U A D B, with A and B smaller Dyck paths.

Try: Choose n, step through the objects, and pick a matched pair to see the same piece in all three.

Make A the left subtree and B the right subtree of a root node, and the path becomes a binary tree with n nodes. Stand a triangle on the base of a polygon with n + 2 corners, place the left subtree’s triangulation on its left side and the right subtree’s on its right, and the tree becomes a triangulation.""",
 r"""カタラン数 1, 1, 2, 5, 14, 42, 132, 429 は二百種類を超える対象を数えますが、その理由はいつも、同じ種類の二つの小さな対象への分解です。ディック経路は、上り n 回と下り n 回からなり、出発点より下へ決して行かない歩みです。軸へ最初に戻る所で U A D B と分かれ、A と B はより小さなディック経路です。

試す：n を選び、対象を順にたどり、対応する組を選んで、三つの中の同じ部品を見てください。

A を根の左部分木、B を右部分木にすると、経路は節点が n 個の二分木になります。n + 2 個の角をもつ多角形の底辺に三角形を立て、その左の辺に左部分木の三角形分割を、右の辺に右部分木の三角形分割を置くと、木は三角形分割になります。""",
 [('Catalan numbers','カタラン数',r"\begin{aligned}C_n&=\frac{1}{n+1}\binom{2n}{n}\\&=\binom{2n}{n}-\binom{2n}{n+1}\end{aligned}"),
  ('Recurrence','漸化式',r"C_{n+1}=\sum_{k=0}^{n}C_kC_{n-k}"),
  ('Generating function','母関数',r"C(z)=1+z\,C(z)^2")],
 r'For \(n=3\) there are \(\binom63-\binom64=20-15=5\) Dyck paths: UDUDUD, UDUUDD, UUDDUD, UUDUDD and UUUDDD. Take UUDUDD: it first returns at the last step, so it is U A D with \(A=\) UDUD and \(B\) empty. The root therefore has only a left subtree, a node with a right child. In the pentagon with vertices 0 to 4 the root triangle stands on the side (0, 4) with apex 3, the left subtree fills the quadrilateral 0, 1, 2, 3 with the triangles (0, 1, 3) and (1, 2, 3), and the diagonals are 0–3 and 1–3.',
 r'\(n=3\) ではディック経路は \(\binom63-\binom64=20-15=5\) 本で、UDUDUD、UDUUDD、UUDDUD、UUDUDD、UUUDDD です。UUDUDD をとると、最後の歩みで初めて軸に戻るので U A D の形で、\(A=\) UDUD、\(B\) は空です。したがって根には左部分木だけがあり、それは右の子をもつ節点です。頂点 0 から 4 の五角形では、根の三角形が辺 (0, 4) の上に頂点 3 で立ち、左部分木が四角形 0, 1, 2, 3 を三角形 (0, 1, 3) と (1, 2, 3) で埋め、対角線は 0–3 と 1–3 です。',
 r'Many bijections between Catalan families exist and they do not all agree; this one is built from the first-return decomposition, so the root triangle corresponds to the first up step and its matching down step. A different convention, for instance last return, would pair the objects differently while counting them the same. The reflection count assumes paths that start and end at height zero.',
 r'カタラン族どうしの全単射は数多くあり、すべてが一致するわけではありません。ここでの全単射は最初の帰還による分解から作っているので、根の三角形は最初の上りとそれに対応する下りに当たります。たとえば最後の帰還を使う別の約束では、数は同じでも対象の組み合わせ方が変わります。折り返しによる数え方は、高さ 0 で始まり 0 で終わる経路を前提にしています。',
 'Why does the reflection trick count the bad paths as C(2n, n+1)?','なぜ折り返しの技法で、悪い経路の数が C(2n, n+1) になるのですか？',
 r'A bad path first touches height \(-1\) at some step. Reflect everything after that step, swapping ups and downs: the path now ends at \(-2\) instead of 0, so it has \(n-1\) ups and \(n+1\) downs. Every path with those step counts must cross \(-1\), and reflecting back after its first touch undoes the map, so bad paths and paths with \(n+1\) downs are in bijection, and there are \(\binom{2n}{n+1}\) of the latter.',
 r'悪い経路は、ある歩みで初めて高さ \(-1\) に触れます。その歩みより後をすべて折り返し、上りと下りを入れ替えます。すると経路は 0 ではなく \(-2\) で終わり、上りが \(n-1\) 回、下りが \(n+1\) 回になります。そのような歩数の経路はどれも \(-1\) を横切るはずで、最初に触れた後を折り返し直すと元に戻るので、悪い経路と下りが \(n+1\) 回の経路は一対一に対応し、後者は \(\binom{2n}{n+1}\) 本あります。',
 [p('n','n','n',1,7,1,4),p('k','Object number','対象の番号',1,429,1,7),p('sel','Matched pair','対応する組',1,7,1,1)]),
L('gf-asymptotics','3. Singularities predict growth','3. 特異点が増え方を予言する',
 r"""Pack a sequence into a power series A(z) = Σ aₙ zⁿ. The series converges inside a disc whose radius ρ is the distance to the nearest singularity, so the coefficients grow like (1/ρ)ⁿ, and the type of the singularity fixes the correction: a simple pole gives a constant, a square-root branch point gives n^{−3/2}.

Try: Choose a sequence and drag n to compare the true coefficients with the prediction.

This is singularity analysis, and it turns a picture of a function in the complex plane into a counting formula. The left panel colors each z by the argument of A(z), with bands at powers of two in modulus, so poles and branch points stand out as places where every color meets.""",
 r"""数列をべき級数 A(z) = Σ aₙ zⁿ に詰め込みます。この級数は、最も近い特異点までの距離を半径 ρ とする円板の内側で収束するので、係数は (1/ρ)ⁿ のように増えます。そして特異点の型が補正を決めます。単純極なら定数、平方根型の分岐点なら n^{−3/2} です。

試す：数列を選び、n をドラッグして本当の係数と予言を比べてください。

これが特異点解析で、複素平面上の関数の図を数え上げの公式に変えます。左の図は各 z を A(z) の偏角で色づけし、絶対値の 2 のべきごとに縞を入れているので、極や分岐点はすべての色が集まる場所として目立ちます。""",
 [('Singularity to growth','特異点から増え方へ',r"\begin{aligned}&A(z)\sim c\,(1-z/\rho)^{-\alpha}\ \ (z\to\rho)\\&\quad\Longrightarrow\quad a_n\sim\frac{c}{\Gamma(\alpha)}\,n^{\alpha-1}\rho^{-n}\end{aligned}"),
  ('Allowed exponents','使える指数',r"\alpha\notin\{0,-1,-2,\dots\}")],
 r'For the Catalan numbers \(C(z)=(1-\sqrt{1-4z})/2z\), the nearest singularity is the branch point \(z=1/4\), where \(C(z)=2-2\sqrt{1-4z}+O(1-4z)\). Here \(\alpha=-1/2\), \(c=-2\) and \(\Gamma(-1/2)=-2\sqrt\pi\), so \(C_n\sim4^n/(\sqrt\pi\,n^{3/2})\). At \(n=10\) this predicts 18 708 against the true \(C_{10}=16\,796\), a ratio of 0.898; at \(n=100\) the ratio is 0.9889, close to the next-order estimate \(1-9/8n\).',
 r'カタラン数では \(C(z)=(1-\sqrt{1-4z})/2z\) で、最も近い特異点は分岐点 \(z=1/4\) です。そこで \(C(z)=2-2\sqrt{1-4z}+O(1-4z)\) です。\(\alpha=-1/2\)、\(c=-2\)、\(\Gamma(-1/2)=-2\sqrt\pi\) なので \(C_n\sim4^n/(\sqrt\pi\,n^{3/2})\) です。\(n=10\) ではこれは 18 708 を予言し、本当の値は \(C_{10}=16\,796\) で比は 0.898 です。\(n=100\) では比は 0.9889 で、次の次数の見積もり \(1-9/8n\) に近い値です。',
 r'The transfer theorem needs more than the nearest singularity: the function must extend a little beyond the circle except near \(\rho\), in a so-called Delta domain, and every singularity on the circle contributes. Partitions fail this completely, since their generating function has the whole unit circle as a natural boundary; their asymptotics come from the saddle-point method instead. The color plots of the algebraic functions use the principal square root, so the cuts drawn are a convention, not part of the function.',
 r'移行定理には最も近い特異点だけでは足りません。関数が \(\rho\) の近く以外では円の少し外まで、いわゆるデルタ領域に延長できなければならず、円周上の特異点はすべて寄与します。分割数はこれをまったく満たしません。その母関数は単位円全体を自然境界としてもつからで、漸近形は代わりに鞍点法から得られます。代数関数の色の図は平方根の主値を使っているので、描かれた切断は約束事であり、関数そのものの一部ではありません。',
 'Why do the derangement fractions converge so much faster than the Catalan ratio?','なぜ完全順列の割合は、カタラン数の比よりもずっと速く収束するのですか？',
 r'Because \(e^{-z}/(1-z)\) has nothing but a simple pole at 1: subtracting \(e^{-1}/(1-z)\) leaves an entire function, whose coefficients shrink faster than any geometric rate, so \(D_n/n!-1/e\) is about \(1/(n+1)!\). The Catalan function has a branch point, whose expansion \((1-4z)^{1/2},(1-4z)^{3/2},\dots\) contributes corrections in powers of \(1/n\), and those die out slowly.',
 r'\(e^{-z}/(1-z)\) には 1 での単純極しかないからです。\(e^{-1}/(1-z)\) を引くと整関数が残り、その係数はどんな幾何級数的な速さよりも速く縮むので、\(D_n/n!-1/e\) はおよそ \(1/(n+1)!\) です。カタラン数の関数は分岐点をもち、その展開 \((1-4z)^{1/2},(1-4z)^{3/2},\dots\) は \(1/n\) のべきの補正を与え、それはゆっくりとしか消えません。',
 [c('seq','Sequence','数列',0,4,1,1,[['Fibonacci','フィボナッチ'],['Catalan','カタラン'],['Motzkin','モツキン'],['Derangements','完全順列'],['Partitions','分割数']]),p('n','n','n',1,100,1,30)])])
