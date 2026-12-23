# Addition by hand: coding theory (exec'd by build.py). The second lab is 3D.
add_expansion('coding-theory','Coding theory: correcting errors','符号理論：誤りを訂正する',r"""Every stored or transmitted bit can be flipped by noise, so a message is sent with redundancy arranged so that a few flips can be found and undone. The arrangement is geometry: codewords are points in the space of all bit strings, far apart in Hamming distance, the number of positions in which two strings differ.

A received word is decoded to the nearest codeword, and a code with minimum distance d corrects any ⌊(d − 1)/2⌋ errors. Hamming built the first such code from three parity checks whose failures spell out the position of the error in binary.

Counting how many balls fit in the space limits how good any code can be, and Reed and Solomon replaced bits by values of a polynomial over a finite field, which reaches the best possible distance and protects every CD, QR code and deep-space probe.""",r"""保存したり送ったりするビットは、雑音で反転することがあります。そこでメッセージには冗長性を加え、いくつかの反転を見つけて元に戻せるように並べます。この並べ方は幾何学です。符号語はすべてのビット列の空間の点で、互いにハミング距離、つまり二つの列が異なる位置の数で遠く離れています。

受け取った語は最も近い符号語に復号し、最小距離 d の符号は任意の ⌊(d − 1)/2⌋ 個の誤りを訂正します。ハミングは最初の符号を三つのパリティ検査から作り、検査の失敗が誤りの位置を二進数で表すようにしました。

空間に球がいくつ入るかを数えると、どの符号の良さにも限界があることが分かります。リードとソロモンはビットを有限体上の多項式の値に置き換え、可能な限り大きな距離を実現しました。この符号は CD や QR コード、深宇宙探査機を守っています。""",'applications','Binary numbers, vectors and matrices, polynomials, modular arithmetic','二進数、ベクトルと行列、多項式、合同算術','Guruswami, Rudra and Sudan · Essential Coding Theory','https://cse.buffalo.edu/faculty/atri/courses/coding-theory/book/',[
L('hamming-74','1. Hamming(7,4): the syndrome points at the error','1. ハミング (7,4)：シンドロームが誤りを指す',
 r"""Number the seven bits of a word 1 to 7 and put parity bits at positions 1, 2 and 4. Parity bit 1 makes the bits whose position has a 1 in its last binary digit (1, 3, 5, 7) add to an even number; bit 2 does the same for 2, 3, 6, 7, and bit 4 for 4, 5, 6, 7. Positions 3, 5, 6 and 7 carry the four message bits.

Try: Flip bits and watch the odd circles; then compare the chance that a 4-bit message arrives wrong with and without the code.

If one bit flips, exactly the checks containing its position fail, and reading the failed checks as a binary number gives the position. In the Venn diagram each check is a circle and each position a region.""",
 r"""語の七つのビットに 1 から 7 まで番号をつけ、位置 1、2、4 にパリティビットを置きます。パリティビット 1 は、位置の二進表示の最下位の桁が 1 のビット（1、3、5、7）の和を偶数にします。ビット 2 は 2、3、6、7 について、ビット 4 は 4、5、6、7 について同じことをします。位置 3、5、6、7 が四つのメッセージのビットを運びます。

試す：ビットを反転させて奇数の円を見てください。そのあと、4 ビットのメッセージが誤って届く確率を、符号を使う場合と使わない場合で比べてください。

あるビットが反転すると、その位置を含む検査だけがちょうど失敗し、失敗した検査を二進数として読むとその位置になります。ベン図では各検査が円、各位置が領域です。""",
 [('Parity checks','パリティ検査',r"H=\begin{pmatrix}0&0&0&1&1&1&1\\0&1&1&0&0&1&1\\1&0&1&0&1&0&1\end{pmatrix}"),
  ('Syndrome','シンドローム',r"\mathbf s=H\mathbf r^{\mathsf T}=H\mathbf e^{\mathsf T}"),
  ('Chance of failure','失敗の確率',r"P_{\rm fail}=1-(1-p)^7-7p(1-p)^6")],
 r'The message 1011 goes to positions 3, 5, 6, 7. Check 1 covers positions 3, 5, 7, holding 1, 0, 1, so bit 1 is 0; check 2 covers 3, 6, 7, holding 1, 1, 1, so bit 2 is 1; check 4 covers 5, 6, 7, holding 0, 1, 1, so bit 4 is 0. The codeword is 0110011. If bit 6 flips, the received word is 0110001: check 1 (positions 1, 3, 5, 7: 0, 1, 0, 1) passes, check 2 (positions 2, 3, 6, 7: 1, 1, 0, 1) fails, check 4 (positions 4, 5, 6, 7: 0, 0, 0, 1) fails. The syndrome 110 in binary is 6. With bits flipping independently at \(p=0.01\), a raw 4-bit message is wrong with probability \(1-0.99^4=0.039\), the coded one only when two or more of seven bits flip: \(0.0020\).',
 r'メッセージ 1011 は位置 3、5、6、7 に入ります。検査 1 は位置 3、5、7 を含み、値は 1、0、1 なのでビット 1 は 0 です。検査 2 は 3、6、7 を含み、値は 1、1、1 なのでビット 2 は 1 です。検査 4 は 5、6、7 を含み、値は 0、1、1 なのでビット 4 は 0 です。符号語は 0110011 です。ビット 6 が反転すると受信語は 0110001 で、検査 1（位置 1、3、5、7：0、1、0、1）は通り、検査 2（位置 2、3、6、7：1、1、0、1）と検査 4（位置 4、5、6、7：0、0、0、1）が失敗します。シンドロームは二進数で 110、つまり 6 です。各ビットが独立に \(p=0.01\) で反転するとき、そのまま送った 4 ビットのメッセージが誤る確率は \(1-0.99^4=0.039\) ですが、符号化すると七つのうち二つ以上が反転したときだけ誤り、\(0.0020\) です。',
 r'The code spends three extra bits for every four, so the comparison is per message, not per use of the channel; at the same energy per message bit the advantage is smaller. Two flips are always miscorrected into a third wrong bit, and three can turn one codeword into another and pass unnoticed. Real channels have bursts, which is why practical systems interleave or use the larger codes of the next two experiments.',
 r'この符号は四ビットごとに三ビットを余分に使うので、比較は通信路の一回の使用あたりではなく、メッセージあたりです。メッセージのビットあたりのエネルギーを同じにすると、利点は小さくなります。二つの反転は必ず誤って訂正され、三つ目の誤ったビットが加わります。三つの反転はある符号語を別の符号語に変え、気づかれずに通ることがあります。実際の通信路では誤りがまとまって起こるので、実用の方式はビットを並べ替えたり、次の二つの実験のような大きな符号を使ったりします。',
 'Why does the syndrome depend only on the error, not on the message?','なぜシンドロームはメッセージによらず、誤りだけで決まるのですか？',
 r'Because every codeword satisfies all three checks, \(H\mathbf c^{\mathsf T}=\mathbf 0\), and the checks are linear. The received word is \(\mathbf r=\mathbf c+\mathbf e\) (addition mod 2), so \(H\mathbf r^{\mathsf T}=H\mathbf c^{\mathsf T}+H\mathbf e^{\mathsf T}=H\mathbf e^{\mathsf T}\). For a single error in position \(i\) this is column \(i\) of \(H\), and Hamming chose the columns to be the numbers 1 to 7 in binary.',
 r'どの符号語も三つの検査をすべて満たし、\(H\mathbf c^{\mathsf T}=\mathbf 0\) で、検査は線形だからです。受信語は \(\mathbf r=\mathbf c+\mathbf e\)（mod 2 の和）なので、\(H\mathbf r^{\mathsf T}=H\mathbf c^{\mathsf T}+H\mathbf e^{\mathsf T}=H\mathbf e^{\mathsf T}\) です。位置 \(i\) の一つの誤りならこれは \(H\) の第 \(i\) 列で、ハミングは列を 1 から 7 の二進表示に選びました。',
 [p('m','Message (0 to 15)','メッセージ（0 から 15）',0,15,1,11),p('p','Bit-flip probability p','ビット反転確率 p',0.0004,0.5,0.0001,0.01)]),
L('hamming-space','2. Balls in Hamming space','2. ハミング空間の球',
 r"""All bit strings of length \(n\) form the corners of an \(n\)-dimensional cube, with an edge between strings that differ in one bit, so the Hamming distance is the length of the shortest path along edges. A code is a set of corners.

Try: Choose a code, move the received word around the cube, and compare the code with the asymptotic limits on the right.

If its codewords are at least \(d\) apart, the balls of radius \(t=\lfloor(d-1)/2\rfloor\) around them do not overlap, and a received word inside a ball decodes to its center. The balls cannot hold more corners than the cube has: \(M\,V(n,t)\le 2^n\), the Hamming bound. A code that meets it exactly is perfect.""",
 r"""長さ \(n\) のすべてのビット列は \(n\) 次元立方体の頂点をなし、一ビットだけ違う列どうしは辺で結ばれます。したがってハミング距離は、辺に沿った最短経路の長さです。符号は頂点の集合です。

試す：符号を選び、受信語を立方体のあちこちへ動かし、右の漸近的な限界と比べてください。

符号語どうしが少なくとも \(d\) 離れていれば、そのまわりの半径 \(t=\lfloor(d-1)/2\rfloor\) の球は重ならず、球の中に受け取った語はその中心に復号されます。球は立方体の頂点より多くの頂点を含めないので \(M\,V(n,t)\le 2^n\) で、これがハミング限界です。ちょうど等号になる符号を完全符号といいます。""",
 [('Size of a ball','球の大きさ',r"V(n,t)=\sum_{i=0}^{t}\binom{n}{i}"),
  ('Hamming bound','ハミング限界',r"M\,V(n,t)\le 2^n"),
  ('Upper limit on the rate','符号化率の上限',r"R=\frac{\log_2 M}{n}\le 1-H_2\!\left(\frac{\delta}{2}\right)"),
  ('Achievable rate','達成できる符号化率',r"R\ge 1-H_2(\delta)\ \ \text{(achievable)}")],
 r'The repetition code {000, 111} has \(d=3\), so \(t=1\). Each ball holds a codeword and its three neighbors, \(V(3,1)=1+3=4\), and two balls hold \(2\times4=8=2^3\) corners: the whole cube, a perfect code. Received 001 decodes to 000. For \(n=4\), {0000, 1111} has \(d=4\) and still \(t=1\); the two balls hold \(2\times5=10\) of the 16 corners, and the six words of weight 2 are tied. Hamming(7,4) has \(16\times V(7,1)=16\times8=128=2^7\) and is perfect; so is the Golay code, \(2^{12}\times V(23,3)=2^{12}\times2048=2^{23}\).',
 r'繰り返し符号 {000, 111} は \(d=3\) なので \(t=1\) です。各球は符号語とその三つの隣を含み \(V(3,1)=1+3=4\) で、二つの球は \(2\times4=8=2^3\) 個、つまり立方体全体の頂点を含みます。完全符号です。受信語 001 は 000 に復号されます。\(n=4\) の {0000, 1111} は \(d=4\) ですが \(t=1\) のままで、二つの球は 16 頂点のうち \(2\times5=10\) 個を含み、重み 2 の六つの語は同点になります。ハミング (7,4) は \(16\times V(7,1)=16\times8=128=2^7\) で完全符号です。ゴレイ符号も \(2^{12}\times V(23,3)=2^{12}\times2048=2^{23}\) で完全符号です。',
 r'The 4-cube is drawn as a cube inside a cube; distances along its edges are exact, but straight-line distances in the picture are not Hamming distances. The curves on the right are the limits as \(n\to\infty\) with \(d/n\) fixed. Perfect binary codes are rare: apart from trivial ones, every perfect binary code has the parameters of a Hamming code or of the binary Golay code. Whether the Gilbert–Varshamov bound is the true limit for binary codes is still an open question.',
 r'4 次元立方体は立方体の中の立方体として描いています。辺に沿った距離は正確ですが、図の直線距離はハミング距離ではありません。右の曲線は、\(d/n\) を固定して \(n\to\infty\) としたときの極限です。二元の完全符号はまれで、自明なものを除くと、どれもハミング符号か二元ゴレイ符号と同じパラメータをもちます。ギルバート・ヴァルシャモフ限界が二元符号の本当の限界かどうかは、いまも未解決の問題です。',
 'Why can a code with d = 4 still correct only one error?','なぜ d = 4 の符号でも訂正できる誤りは一つだけなのですか？',
 r'Two errors can land on a word at distance 2 from two codewords at once, halfway between them, and nothing tells the decoder which way to go. Correcting \(t\) errors needs the balls of radius \(t\) to be disjoint, which needs \(d\ge 2t+1\). The extra distance is not wasted: a \(d=4\) code corrects one error and at the same time detects any two.',
 r'二つの誤りで、二つの符号語から同時に距離 2、つまりちょうど中間の語に着くことがあり、復号器にはどちらへ向かうべきか分かりません。\(t\) 個の誤りを訂正するには半径 \(t\) の球が重ならないことが必要で、それには \(d\ge 2t+1\) が要ります。余分な距離は無駄ではありません。\(d=4\) の符号は一つの誤りを訂正し、同時に任意の二つの誤りを検出します。',
 [c('code','Code','符号',0,4,1,0,[['{000, 111}','{000, 111}'],['even weight, n = 3','偶数重み、n = 3'],['{0000, 1111}','{0000, 1111}'],['{0000, 0011, 1100, 1111}','{0000, 0011, 1100, 1111}'],['five words, n = 4','五語、n = 4']]),p('recv','Received word (as a number)','受信語（数として）',0,15,1,1)]),
L('reed-solomon','3. Reed–Solomon: a polynomial survives damage','3. リード・ソロモン：多項式は損傷に耐える',
 r"""Work in the field of integers mod 13, where every nonzero number has an inverse. Write the \(k\) message symbols as the coefficients of a polynomial \(P\) of degree below \(k\) and send its values at \(n\) points. Any \(k\) correct values determine \(P\), just as two points fix a line, so two codewords agree in at most \(k-1\) places and the minimum distance is \(n-k+1\), the most the Singleton bound allows.

Try: Corrupt or erase symbols and watch the decoder until the budget runs out.

Berlekamp and Welch decode by looking for an error locator \(E\), a polynomial vanishing at the bad positions, together with \(Q=PE\): the conditions \(Q(x_i)=y_iE(x_i)\) are linear, and one division gives \(P\).""",
 r"""13 を法とする整数の体で考えます。ここでは 0 でないどの数にも逆数があります。\(k\) 個のメッセージの記号を、次数 \(k\) 未満の多項式 \(P\) の係数とし、\(n\) 個の点での値を送ります。正しい値が \(k\) 個あれば、二点で直線が決まるように \(P\) が決まるので、二つの符号語が一致するのは高々 \(k-1\) か所で、最小距離は \(n-k+1\) です。これはシングルトン限界が許す最大です。

試す：記号を誤らせたり消したりして、予算が尽きるまで復号器を見てください。

バーレカンプとウェルチは、誤った位置で 0 になる誤り位置多項式 \(E\) と \(Q=PE\) を合わせて探すことで復号します。条件 \(Q(x_i)=y_iE(x_i)\) は線形で、割り算を一回すると \(P\) が得られます。""",
 [('Codeword','符号語',r"c_i=P(x_i),\ \ \deg P<k"),
  ('Minimum distance','最小距離',r"d=n-k+1"),
  ('Key equation','鍵となる方程式',r"\begin{aligned}&Q(x_i)=y_i\,E(x_i),\\&\deg E=e,\ \deg Q<e+k\end{aligned}"),
  ('Recovered message','復元したメッセージ',r"P=\frac{Q}{E}"),
  ('Error budget','誤りの予算',r"2e+s\le n-k")],
 r'Over GF(13) take \(P(x)=5+2x^2\) (\(k=3\)) and send its values at \(x=1,\dots,9\): 7, 0, 10, 11, 3, 12, 12, 3, 11, so \(d=7\). Change the symbols at \(x=2\) and \(x=5\) to 4 and 7, and erase the one at \(x=7\). Eight values survive, so the decoder can afford \(\lfloor(8-3)/2\rfloor=2\) errors. Solving the linear system gives \(E(x)=x^2+6x+10\), which is \((x-2)(x-5)\) because \(-7\equiv6\) mod 13, and dividing \(Q\) by \(E\) returns \(5+2x^2\). One more error would make \(2e+s=7>6\), and the decoder can no longer guarantee anything.',
 r'GF(13) 上で \(P(x)=5+2x^2\)（\(k=3\)）をとり、\(x=1,\dots,9\) での値 7、0、10、11、3、12、12、3、11 を送ります。\(d=7\) です。\(x=2\) と \(x=5\) の記号を 4 と 7 に変え、\(x=7\) の記号を消します。残る値は八つなので、復号器は \(\lfloor(8-3)/2\rfloor=2\) 個の誤りまで払えます。連立一次方程式を解くと \(E(x)=x^2+6x+10\) で、mod 13 では \(-7\equiv6\) なのでこれは \((x-2)(x-5)\) です。\(Q\) を \(E\) で割ると \(5+2x^2\) に戻ります。もう一つ誤りが増えると \(2e+s=7>6\) となり、復号器は何も保証できなくなります。',
 r'Real Reed–Solomon codes use the field with 256 elements, so that a symbol is a byte, and lengths up to 255; GF(13) keeps the picture small. Past the budget the decoder either reports failure or, less often, lands on a different codeword, as the experiment shows. The gray line joining the decoded values is only a guide for the eye: over a finite field a polynomial is a set of points, not a curve.',
 r'実際のリード・ソロモン符号は 256 個の元をもつ体を使い、記号が 1 バイトになるようにし、長さは 255 までです。GF(13) は図を小さくするためです。予算を超えると、復号器は失敗を報告するか、まれに別の符号語にたどり着きます。この実験でもそれが見られます。復号した値をつなぐ灰色の線は目の助けにすぎません。有限体上の多項式は曲線ではなく、点の集合です。',
 'Why is an erasure only half as expensive as an error?','なぜ消失は誤りの半分の費用で済むのですか？',
 r'An erasure tells the decoder where the damage is, so it costs one unknown value; an error hides its position as well as its value, so it costs two. Deleting the \(s\) erased points leaves a Reed–Solomon code of length \(n-s\) and distance \(n-s-k+1\), which corrects \(\lfloor(n-s-k)/2\rfloor\) errors. That is the condition \(2e+s\le n-k\).',
 r'消失は損傷の位置を復号器に教えるので、費用は未知の値一つ分です。誤りは値だけでなく位置も隠すので、費用は二つ分です。\(s\) 個の消失した点を除くと、長さ \(n-s\)、距離 \(n-s-k+1\) のリード・ソロモン符号が残り、\(\lfloor(n-s-k)/2\rfloor\) 個の誤りを訂正できます。これが条件 \(2e+s\le n-k\) です。',
 [p('k','Message length k','メッセージの長さ k',2,6,1,3),p('n','Code length n','符号の長さ n',4,12,1,9),p('seed','Message (pick one)','メッセージ（選ぶ）',0,99,1,7)])])
