# Addition by hand: camera lenses, depth of field, the lens cutaway and autofocus (exec'd by build.py). Lab 2 is 3D.
add_expansion('camera-lenses','Camera lenses and autofocus','カメラのレンズとオートフォーカス',r"""A camera lens has one job: to bring the light from each point of a scene back together at one point of the sensor. It can do that exactly for only one distance at a time, so everything nearer or farther is drawn as a small disc instead of a point, and the photographer chooses, with the aperture, how fast those discs grow.

The glass itself is a compromise too: spherical surfaces are easy to polish but do not focus perfectly, which is why a good lens has six or more elements where one would seem to do, and why every lens is sharpest a few stops down from wide open. Finding focus quickly is a separate problem, solved by letting the sensor compare the views through the two halves of the lens.

These experiments set the depth of field, open a lens to see the glass, the iris and the focusing movement, and focus a camera both ways.""",r"""カメラのレンズの仕事は一つです。被写体の各点から出た光を、センサーの一点に再び集めることです。これを正確にできるのは一度に一つの距離だけなので、それより近いものや遠いものは、点ではなく小さな円として写ります。その円がどれだけ速く大きくなるかを、撮影者は絞りで選びます。

ガラスそのものも妥協の産物です。球面は磨きやすい反面、光を完全には集められません。良いレンズが 1 枚で済みそうなところに 6 枚以上のガラスを使うのも、どのレンズも開放から数段絞ったところで最も鮮明になるのも、そのためです。ピントをすばやく見つけるのは別の問題で、レンズの二つの半分を通した眺めをセンサーに比べさせることで解決しています。

ここでの実験では、被写界深度を決め、レンズを開けてガラスと絞りとピント合わせの動きを見て、二つの方式でカメラのピントを合わせます。""",'engineering','Geometric optics (the thin-lens equation), similar triangles, logarithmic scales','幾何光学（薄レンズの式）、相似な三角形、対数目盛り','R. Kingslake · Optics in Photography (SPIE Press)','https://spie.org/Publications/Book/6394',[
L('lens-depth-of-field','1. Depth of field','1. 被写界深度',
 r"""A lens of focal length \(f\) focused at distance \(s\) forms a sharp image only of things at that distance. A point at any other distance \(d\) comes to a focus in front of or behind the sensor, and on the sensor its light covers a disc.

Try: Close the aperture, then choose a longer focal length, and watch the depth of field change.

Similar triangles give the size of that disc: it is proportional to the diameter of the aperture, \(f/N\), and to how far the point is from the focused distance measured in the way a lens sees distance, \(|1/d-1/s|\). If the disc is smaller than the eye can tell from a point in the final picture, about 0.03 mm on a full-frame sensor, the point looks sharp.

The range of distances that pass this test is the depth of field. It grows as the aperture closes, shrinks rapidly with focal length, and reaches all the way to infinity once the lens is focused at the hyperfocal distance.""",
 r"""焦点距離 \(f\) のレンズを距離 \(s\) に合わせると、鮮明な像を結ぶのはその距離にあるものだけです。別の距離 \(d\) にある点は、センサーの手前か奥で焦点を結び、センサー上ではその光が円に広がります。

試す：絞りを絞り、次に焦点距離を長くして、被写界深度の変化を見てください。

相似な三角形から、この円の大きさが分かります。絞りの直径 \(f/N\) に比例し、レンズにとっての距離の測り方 \(|1/d-1/s|\) で見た、ピント位置からの離れ具合に比例します。この円が、最終的な写真で目が点と区別できない大きさ、フルサイズセンサーで約 0.03 mm より小さければ、その点は鮮明に見えます。

この条件を満たす距離の範囲が被写界深度です。絞るほど広がり、焦点距離が長いほど急に狭くなり、過焦点距離にピントを合わせると無限遠まで届きます。""",
 [('Thin lens','薄いレンズ',r"\frac1s+\frac1v=\frac1f"),
  ('Blur disc','ぼけの円',r"b=\frac{f^{2}}{N\,(s-f)}\cdot\frac{|d-s|}{d}"),
  ('Hyperfocal distance','過焦点距離',r"H=\frac{f^{2}}{Nc}+f"),
  ('Near and far limits','近い限界と遠い限界',r"\begin{aligned}D_{\rm near}&=\frac{s\,(H-f)}{H+s-2f}\\D_{\rm far}&=\frac{s\,(H-f)}{H-s}\end{aligned}")],
 r'A 50 mm lens at \(f/2.8\) with \(c=0.03\) mm has \(H=50^2/(2.8\times0.03)+50=29.8\) m. Focused at 3 m it is sharp from 2.73 m to 3.33 m, a zone 0.60 m deep. At \(f/8\) the hyperfocal distance falls to 10.5 m and the zone widens to 2.34 m to 4.19 m. An 85 mm lens at \(f/1.8\) focused at 2 m holds only 1.97 m to 2.03 m, six centimeters, while a 24 mm lens at \(f/8\) focused at 3 m is sharp from 1.34 m to infinity.',
 r'50 mm のレンズを \(f/2.8\)、\(c=0.03\) mm とすると、\(H=50^2/(2.8\times0.03)+50=29.8\) m です。3 m に合わせると 2.73 m から 3.33 m まで鮮明で、深さは 0.60 m です。\(f/8\) では過焦点距離は 10.5 m に下がり、範囲は 2.34 m から 4.19 m に広がります。85 mm のレンズを \(f/1.8\) で 2 m に合わせると、鮮明なのは 1.97 m から 2.03 m のわずか 6 cm です。24 mm のレンズを \(f/8\) で 3 m に合わせると、1.34 m から無限遠まで鮮明です。',
 r'This is the thin-lens model, which treats the lens as a single surface; it is accurate at ordinary distances and less so for close-up work, where the pupils of a real lens matter. The 0.03 mm criterion assumes a full-frame sensor and a moderate print; a smaller sensor or a larger print needs a stricter one. Diffraction, treated in the next experiment, is left out here.',
 r'これは薄レンズのモデルで、レンズを一つの面として扱います。普通の距離では正確ですが、実際のレンズの瞳の位置が効いてくる接写では精度が下がります。0.03 mm という基準は、フルサイズセンサーと中程度の大きさのプリントを想定しています。センサーが小さい場合やプリントが大きい場合は、より厳しい基準が必要です。次の実験で扱う回折は、ここでは省いています。',
 'Why does a portrait lens blur the background so much more than a wide-angle lens at the same f-number?','同じ F 値でも、ポートレート用のレンズが広角レンズよりずっと大きく背景をぼかすのはなぜですか？',
 r'The blur disc is proportional to \(f^2/N\). At the same f-number an 85 mm lens has an opening three and a half times wider than a 24 mm lens and also magnifies the blur more, so its discs are about twelve times larger.',
 r'ぼけの円は \(f^2/N\) に比例します。同じ F 値でも、85 mm のレンズは 24 mm のレンズの 3.5 倍の直径の開口をもち、ぼけをより大きく拡大もするので、円は約 12 倍になります。',
 [c('f','Focal length','焦点距離',0,4,1,2,[['24 mm','24 mm'],['35 mm','35 mm'],['50 mm','50 mm'],['85 mm','85 mm'],['135 mm','135 mm']]),c('N','Aperture','絞り',0,9,1,3,[['f/1.4','f/1.4'],['f/1.8','f/1.8'],['f/2','f/2'],['f/2.8','f/2.8'],['f/4','f/4'],['f/5.6','f/5.6'],['f/8','f/8'],['f/11','f/11'],['f/16','f/16'],['f/22','f/22']]),p('ls',r'Focus distance: \(\log_{10}\) meters',r'ピント位置：\(\log_{10}\) メートル',-0.52,2,0.02,0.48)]),
L('lens-cutaway','2. Inside the lens: glass, iris and the sharpest aperture','2. レンズの中：ガラス、絞り、最も鮮明な絞り',
 r"""A single piece of glass with spherical faces does not bring parallel light to one point: rays through its edge cross the axis nearer the lens than rays through its middle. The resulting blur, spherical aberration, shrinks with the cube of the f-number, so stopping down cures it quickly.

Try: Stop the lens down one step at a time and find the aperture that gives the sharpest image.

A photographic lens instead shares the bending among several elements, positive and negative, arranged almost symmetrically about the iris so that the errors of one group cancel those of the other. The iris is a ring of thin curved blades that swing together to leave a nearly circular opening.

Closing it also runs into a limit that no design can remove: light passing through a small hole spreads, and the smallest spot it can form, the Airy disc, grows in proportion to the f-number. Between the two limits lies the sharpest aperture.""",
 r"""球面をもつ 1 枚のガラスは、平行な光を一点に集めません。縁を通る光線は、中心を通る光線よりレンズに近いところで軸と交わります。こうして生じるぼけ、すなわち球面収差は F 値の 3 乗に反比例して小さくなるので、絞ればすぐに消えます。

試す：絞りを一段ずつ絞り、最も鮮明な像になる絞りを見つけてください。

写真用のレンズは、光を曲げる仕事を正と負の複数のレンズに分担させ、絞りをはさんでほぼ対称に並べて、一方の群の誤差をもう一方の群で打ち消します。絞りは、薄い曲がった羽根を輪に並べたもので、いっせいに回ってほぼ円形の開口を残します。

絞ると、どんな設計でも取り除けない限界にもぶつかります。小さな穴を通る光は広がり、作れる最小の点であるエアリーディスクは、F 値に比例して大きくなります。二つの限界の間に、最も鮮明な絞りがあります。""",
 [('Spherical aberration','球面収差',r"b_{\rm sph}\approx\frac{0.067\,f}{N^{3}}"),
  ('Airy disc','エアリーディスク',r"b_{\rm Airy}=2.44\,\lambda N"),
  ('Total blur','全体のぼけ',r"b\approx\sqrt{b_{\rm sph}^{2}+b_{\rm Airy}^{2}}"),
  ('Focusing movement','ピント合わせの移動量',r"\Delta=\frac{f^{2}}{s-f}")],
 r'For a single 50 mm element at \(f/2.8\) the aberration blur is \(0.067\times50/2.8^3=0.153\) mm, five times the 0.03 mm that counts as sharp; it falls to 6.5 µm at \(f/8\), where the Airy disc for green light is \(2.44\times0.55\ \mu\mathrm{m}\times8=10.7\) µm, so a single element is at its best there, about 12.6 µm. A six-element design that cuts the aberration forty-fold reaches 5.0 µm at \(f/3.2\). To focus from infinity down to 3 m the whole optical group moves forward \(50^2/(3000-50)=0.85\) mm; to reach 0.45 m it moves 6.25 mm.',
 r'50 mm のレンズ 1 枚を \(f/2.8\) で使うと、収差によるぼけは \(0.067\times50/2.8^3=0.153\) mm で、鮮明とみなせる 0.03 mm の 5 倍です。\(f/8\) では 6.5 µm に下がります。そこでは緑の光のエアリーディスクが \(2.44\times0.55\ \mu\mathrm{m}\times8=10.7\) µm なので、1 枚のレンズはここで最良となり、約 12.6 µm です。収差を 40 分の 1 に抑える 6 枚構成の設計は、\(f/3.2\) で 5.0 µm に達します。無限遠から 3 m までピントを移すには、光学系全体が \(50^2/(3000-50)=0.85\) mm 前へ動きます。0.45 m まで寄るには 6.25 mm 動きます。',
 r'The glass is drawn to the proportions of a double-Gauss lens but is not a ray-traced prescription, and the gold rays are a sketch of the cone of light, not exact paths. The forty-fold correction is a representative figure for the center of the picture; real lenses are also limited by other aberrations that grow towards the corners, and many modern lenses focus by moving a small inner group, not the whole cell.',
 r'ガラスはダブルガウス型レンズの比率で描いていますが、光線追跡した設計値ではありません。金色の光線は光の円錐を模式的に示したもので、正確な経路ではありません。40 分の 1 という補正は画面中心での代表的な値です。実際のレンズは、画面の隅に向かって大きくなる別の収差にも制限されます。また最近のレンズの多くは、鏡筒全体ではなく内側の小さな群を動かしてピントを合わせます。',
 'Why is a lens not at its sharpest either wide open or fully stopped down?','レンズが、開放でも最小絞りでも最も鮮明にならないのはなぜですか？',
 r'Wide open, the outer parts of the glass are in use and their aberrations blur the image; that blur falls as the cube of the f-number. Stopped far down, the small opening spreads the light by diffraction, a blur that rises in proportion to the f-number. The sharpest setting is where the two are about equal.',
 r'開放では、ガラスの外側の部分も使われ、その収差が像をぼかします。このぼけは F 値の 3 乗に反比例して減ります。大きく絞ると、小さな開口が回折によって光を広げ、このぼけは F 値に比例して増えます。両者がほぼ等しくなるところが、最も鮮明な設定です。',
 [c('N','Aperture','絞り',0,9,1,3,[['f/1.4','f/1.4'],['f/1.8','f/1.8'],['f/2','f/2'],['f/2.8','f/2.8'],['f/4','f/4'],['f/5.6','f/5.6'],['f/8','f/8'],['f/11','f/11'],['f/16','f/16'],['f/22','f/22']]),p('ls',r'Focus distance: \(\log_{10}\) meters',r'ピント位置：\(\log_{10}\) メートル',-0.35,2,0.02,0.48)]),
L('phase-detect-af','3. Autofocus: phase detection and contrast','3. オートフォーカス：位相差とコントラスト',
 r"""There are two ways for a camera to find focus by looking through its own lens. Contrast detection uses the fact that a focused image has the strongest fine detail: the camera moves the lens a little, measures the contrast, and keeps going while it rises. It is accurate but slow, because a single measurement says neither which way to move nor how far, and the peak is recognized only after passing it.

Try: Focus once by contrast and once by phase detection, and compare how the lens moves.

Phase detection compares two views. Light from the left half of the lens and light from the right half arrive at the same place on the sensor only when the image is in focus; otherwise the two half-images are displaced sideways, in one direction if the lens is too far forward and the other if it is too far back. Pixels masked to see one half each measure that displacement, and one reading gives the full correction.""",
 r"""カメラが自分のレンズを通してピントを見つける方法は二つあります。コントラスト検出は、ピントの合った像で細かい模様が最も強くなることを使います。レンズを少し動かし、コントラストを測り、上がっている間は動かし続けます。正確ですが遅い方法です。一回の測定では、どちらへどれだけ動かせばよいかが分からず、頂上は通り過ぎて初めてそれと分かるからです。

試す：コントラスト検出と位相差検出でそれぞれピントを合わせ、レンズの動き方を比べてください。

位相差検出は二つの眺めを比べます。レンズの左半分を通った光と右半分を通った光がセンサーの同じ場所に届くのは、ピントが合っているときだけです。そうでなければ、二つの半分の像は横にずれます。レンズが前に出すぎていれば一方へ、後ろすぎていれば反対へずれます。片方の半分だけが見えるように遮光した画素がこのずれを測り、一回の読み取りで必要な補正がすべて分かります。""",
 [('Blur disc','ぼけの円',r"b=\frac{|\delta|}{N}"),
  ('Shift between the half-images','半分の像のずれ',r"\Delta x=\frac{4}{3\pi}\cdot\frac{\delta}{N}\approx0.424\,\frac{\delta}{N}"),
  ('Contrast of fine detail','細かい模様のコントラスト',r"C(\nu)=\left|\frac{2J_{1}(\pi\nu b)}{\pi\nu b}\right|")],
 r'With the sensor 0.6 mm from focus at \(f/2.8\) the blur disc is \(0.6/2.8=0.214\) mm across and the two half-aperture images are \(0.424\times0.214=0.091\) mm apart, about 23 pixels of 4 µm, an easy thing to measure. Wide open at \(f/1.4\) the same error gives 0.182 mm. The contrast of a pattern of 10 line pairs per mm, by comparison, is under three per cent at that defocus, flat and useless as a guide, and climbs back only within about 0.3 mm of focus.',
 r'\(f/2.8\) でセンサーがピントから 0.6 mm ずれていると、ぼけの円の直径は \(0.6/2.8=0.214\) mm で、開口の二つの半分が作る像は \(0.424\times0.214=0.091\) mm ずれます。4 µm の画素で約 23 個分で、容易に測れます。\(f/1.4\) の開放では、同じずれで 0.182 mm になります。これに対して、1 mm あたり 10 本の模様のコントラストは、このずれでは 3 % に届かず、平らで手がかりになりません。コントラストが戻ってくるのは、ピントから約 0.3 mm 以内に入ってからです。',
 r'The two half-images are drawn for a simple edge and stripe, with the blur modeled as a uniform disc and each half as a half disc; real phase-detection pixels see overlapping parts of the pupil and need a calibration. The contrast search shown is a plain halving search, simpler than the predictive routines in a real camera, and noise and subject movement are left out.',
 r'二つの半分の像は、単純な縁と縞について描いています。ぼけは一様な円、それぞれの半分は半円としてモデル化しました。実際の位相差画素は瞳の重なり合う部分を見ており、較正が必要です。ここに示したコントラストの探索は、歩幅を半分にしていくだけの単純なもので、実際のカメラの予測的な手順より簡単です。ノイズと被写体の動きは省いています。',
 'Why can phase detection focus in one movement when contrast detection has to hunt?','コントラスト検出は行ったり来たりするのに、位相差検出が一回の動きでピントを合わせられるのはなぜですか？',
 r'The displacement between the two half-aperture images is proportional to the focus error and changes sign with its direction, so one measurement gives both the distance and the way to go. Contrast is the same on both sides of focus and says only how good the present position is, so the camera must move to learn anything.',
 r'開口の二つの半分が作る像のずれは、ピントの誤差に比例し、その向きによって符号が変わります。だから一回の測定で、動かす距離と向きの両方が分かります。コントラストはピントの前後で同じ値をとり、今の位置がどれだけ良いかしか教えてくれないので、カメラは動かしてみなければ何も分かりません。',
 [c('N','Aperture','絞り',0,9,1,3,[['f/1.4','f/1.4'],['f/1.8','f/1.8'],['f/2','f/2'],['f/2.8','f/2.8'],['f/4','f/4'],['f/5.6','f/5.6'],['f/8','f/8'],['f/11','f/11'],['f/16','f/16'],['f/22','f/22']]),p('d','Sensor distance from focus (mm)','ピント位置からのセンサーのずれ（mm）',-1.5,1.5,0.02,0.6)])])
