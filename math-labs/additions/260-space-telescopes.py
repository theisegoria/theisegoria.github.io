# Addition by hand: space telescopes (exec'd by build.py). All three labs are 3D.
extra_sources['st-sunshield']=('NASA Science · Webb’s sunshield','https://science.nasa.gov/mission/webb/webbs-sunshield/')
add_expansion('space-telescopes','Space telescopes: a mirror unfolded in the cold','宇宙望遠鏡：寒さの中で開く鏡',r"""A telescope in space is free of the shimmering air that blurs every star seen from the ground, and free of the warm glow that drowns faint infrared light. To use that freedom it needs a big mirror and it needs to be cold, and both are hard to arrange on top of a rocket.

A big mirror does not fit. The widest fairing available to the James Webb telescope had 4.57 m of room inside, and its mirror is 6.6 m across, so the mirror was made in eighteen pieces and folded. Then the pieces had to be lined up again, a million and a half kilometers away, to a small part of the length of a light wave.

And a warm telescope glows in the very light it is trying to see. So it stands in the shade of a parasol as large as a tennis court, thinner than a sheet of paper, that keeps out all but a trace of the Sun's heat. These experiments unfold the telescope, turn eighteen mirrors into one, and find out why the parasol has five layers.""",r"""宇宙に置いた望遠鏡には、地上から見る星をいつもぼかしている空気の揺らぎがありません。かすかな赤外線を埋もれさせる、暖かい光もありません。その利点を生かすには、大きな鏡と低い温度が必要です。ロケットで運ぶとなると、どちらも簡単ではありません。

大きな鏡は、そのままでは積めません。ジェイムズ・ウェッブ宇宙望遠鏡を運んだロケットの収納部は、内側の幅が 4.57 m でした。鏡の直径は 6.6 m です。そこで鏡を 18 枚に分けて折りたたみました。そして 150 万 km 離れた場所で、光の波長のごく一部という細かさで、もう一度並べ直したのです。

また、暖かい望遠鏡は、見ようとしている光と同じ光を自分で出してしまいます。そこで、テニスコートほどの広さで紙より薄い日傘の陰に立ち、太陽の熱をほとんどすべてさえぎります。ここでの実験では、望遠鏡を開き、18 枚の鏡を 1 枚にし、日傘がなぜ 5 枚重ねなのかを確かめます。""",'engineering','Reflection and focal length; waves, wavelength and interference; angles measured in arcseconds; radiated heat and absolute temperature','反射と焦点距離、波・波長・干渉、秒角で測る角度、放射による熱と絶対温度','M. W. McElwain et al. · The James Webb Space Telescope Mission: Optical Telescope Element Design, Development, and Performance (2023)','https://arxiv.org/abs/2301.01779',[
L('st-unfold','1. Open the mirror','1. 鏡を開く',
 r"""A telescope collects light with its first mirror and sorts it by direction. The wider that mirror, the finer the detail: light of wavelength \(\lambda\) falling on a mirror of width \(D\) cannot be sorted more finely than an angle of about \(\lambda/D\). So the mirror has to be wide, wider than any rocket.

Try: Press Unfold, or drag the gold point, and watch the parts leave the dashed circle one after another.

The order matters. The sunshield comes first, because everything after it depends on the shade. Its two long trays swing down, a tower lifts the telescope clear of them, side booms pull the sheets out to their full width, and the sheets are tightened one at a time. The tripod with the secondary mirror folds out next, and the two wings of the main mirror swing out last. With the James Webb this took from the third to the thirteenth day of the flight.

Once the secondary mirror is in place the light has a path. The dished primary, 18 hexagons of gold on beryllium, sends it forward to the small convex secondary, which sends it back through a hole in the middle. A third mirror cleans up the image over a wide field, and a flat fourth one can tilt to hold the picture steady while the camera collects light.

The secondary does something else as well. It narrows the converging beam so gently that a telescope about 8 m long behaves like a simple mirror with a focal length of 131 m. A longer focal length spreads the sky over more of the camera.

Every ray in the picture is traced through the published shapes of the four mirrors. The dots leave together, as one flat wavefront. Watch how they arrive.""",
 r"""望遠鏡は、最初の鏡で光を集め、来た方向ごとに分けます。その鏡が広いほど、細かいところまで見分けられます。波長 \(\lambda\) の光を幅 \(D\) の鏡で受けると、およそ \(\lambda/D\) という角度より細かくは分けられないからです。だから鏡は広くなければなりません。どんなロケットよりもです。

試す：「展開する」を押すか、金色の点をドラッグして、部品が 1 つずつ破線の円の外へ出ていく様子を見てください。

順番には意味があります。最初はサンシールドです。後に続くすべてが、その日陰を必要とするからです。2 枚の長い台が倒れ、塔が望遠鏡を持ち上げ、横のブームが膜をいっぱいに引き出し、膜を 1 枚ずつ張ります。次に副鏡を載せた三脚が開き、最後に主鏡の 2 枚の翼が開きます。ジェイムズ・ウェッブ宇宙望遠鏡では、打ち上げの 3 日目から 13 日目までかかりました。

副鏡が所定の位置に着くと、光の通り道ができます。くぼんだ主鏡は、ベリリウムに金を付けた 18 枚の六角形です。光を前へ送り、小さな凸面の副鏡がそれを中央の穴へ送り返します。第 3 の鏡が広い視野の像を整え、平らな第 4 の鏡は、カメラが光をためている間、わずかに傾いて像を静止させます。

副鏡にはもう 1 つ役目があります。集まってくる光の束をごくゆるやかに絞るので、長さ 8 m ほどの望遠鏡が、焦点距離 131 m の 1 枚の鏡と同じ働きをします。焦点距離が長いほど、空はカメラの上に大きく広がります。

図の光線はすべて、公表されている 4 枚の鏡の形をもとに追跡したものです。点は、1 枚の平らな波面として同時に出発します。どのように到着するかを見てください。""",
 [('Finest detail','見分けられる細かさ',r"\theta\approx\frac{\lambda}{D}"),
  ('Shape of each curved mirror','曲面鏡の形',r"y^2+z^2=2Rx-(1+K)x^2"),
  ('Reflection','反射',r"\mathbf d'=\mathbf d-2(\mathbf d\cdot\mathbf n)\,\mathbf n"),
  ('Area of 18 hexagons','18 枚の六角形の面積',r"A=18\cdot\frac{\sqrt3}{2}\,a^2")],
 r'Each hexagon is \(a=1.32\) m between opposite flat edges, so its area is \(\tfrac{\sqrt3}{2}(1.32)^2=1.51\ \mathrm{m^2}\), and eighteen make \(27.2\ \mathrm{m^2}\). Open, the mirror is \(6.13\) m wide, and at a wavelength of \(2\ \mu\mathrm m\) the blur across is \(2\times10^{-6}/6.13=3.3\times10^{-7}\) radian, or \(0.067\) seconds of arc. With the wings folded the width would be \(3.83\) m and the blur \(0.108\) seconds. From the primary to the camera the light covers \(7.2+8.0+1.8+3.0=20\) m.',
 r'六角形は、向かい合う辺の間が \(a=1.32\) m なので、1 枚の面積は \(\tfrac{\sqrt3}{2}(1.32)^2=1.51\ \mathrm{m^2}\)、18 枚で \(27.2\ \mathrm{m^2}\) です。開いた鏡の幅は \(6.13\) m で、波長 \(2\ \mu\mathrm m\) での横方向のぼけは \(2\times10^{-6}/6.13=3.3\times10^{-7}\) ラジアン、つまり \(0.067\) 秒角です。翼をたたんだままなら幅は \(3.83\) m、ぼけは \(0.108\) 秒角です。主鏡からカメラまで、光は \(7.2+8.0+1.8+3.0=20\) m 進みます。',
 r'The overall sizes, the mirror shapes and their distances are the published ones, rounded to a tenth of a millimeter; traced through them the focal length comes out as 133 m, within about one percent of the quoted 131.4 m. The folding order is real, but the hinges, trusses, trays and the body underneath are simplified, and the angles at which parts are folded were chosen here so that they clear one another and fit the fairing. The usable mirror area is a little smaller than 18 full hexagons, about \(25\ \mathrm{m^2}\), because edges are trimmed and the tripod casts a shadow.',
 r'全体の寸法、鏡の形、鏡の間の距離は、公表されている値を 0.1 mm の桁まで使っています。それで光線を追跡すると焦点距離は 133 m になり、公称の 131.4 m と約 1 パーセントの差に収まります。展開の順番は実際のとおりですが、ちょうつがい、骨組み、台、下の衛星本体は簡略化してあります。折りたたむ角度は、部品どうしが当たらず収納部に入るように、ここで決めたものです。実際に使える鏡の面積は、縁が削られ三脚の影もできるので、六角形 18 枚分より少し小さく、約 \(25\ \mathrm{m^2}\) です。',
 'Why do all the dots reach the camera at the same moment?','すべての点が同時にカメラに着くのはなぜですか？',
 r'A sharp image needs the waves from every part of the mirror to arrive in step, so every route from a flat wavefront to the image must have the same length. That condition is what fixes the shapes of the mirrors. A dish of the wrong shape would send some dots in early, and the star would blur.',
 r'鋭い像ができるには、鏡のどの部分から来る波も足並みをそろえて届かなければなりません。つまり、平らな波面から像までのどの道も、同じ長さでなければなりません。鏡の形は、この条件で決まります。形が違うと早く着く点が出て、星はぼけてしまいます。',
 [p('s','Unfolding (0 folded, 7 open)','展開の段階（0 折りたたみ、7 完了）',0,7,0.01,7),c('light','Starlight','星の光',0,1,1,1,[['Off','なし'],['On','あり']])]),
L('st-phasing','2. Eighteen telescopes become one','2. 18 台の望遠鏡を 1 台にする',
 r"""When a segmented telescope first looks at a star it sees eighteen. Each segment is a mirror in its own right, tilted a little differently from its neighbors, and each puts its own picture of the star in its own place.

Try: Press Align. First the spots slide together, then the segments level out. Watch what the second step does that the first does not.

Bringing the spots together is only a matter of tilt. Six small actuators behind each segment turn it until all eighteen pictures lie on top of each other. The stack is bright, but it is no sharper than one segment alone could make it, because each segment is only 1.3 m wide.

To act as one mirror of 6.5 m the segments must also stand at the right height. A segment that is too far back by \(p\) makes its light travel \(2p\) farther, there and back. If that is half a wavelength, its wave arrives with a trough where the others have a crest and takes light away from the center instead of adding to it.

When the heights agree the eighteen waves add. The center of the image becomes eighteen times brighter than eighteen beams that ignore each other, and five times narrower. The brightness of the peak, compared with a perfect mirror, is the Strehl ratio.

How good is good enough? Random height errors with an rms value \(\sigma\) lower the peak by the factor \(e^{-(4\pi\sigma/\lambda)^2}\). The James Webb was asked to reach 0.8 at a wavelength of 2 µm, and the segments were set to about 50 nanometers, less than a thousandth of the width of a hair. The actuators can move in steps smaller than ten nanometers.""",
 r"""分割鏡の望遠鏡が初めて星を見ると、18 個の星が見えます。鏡は 1 枚ずつが独立した鏡で、隣とは少しずつ傾きが違います。そのため、それぞれが星の像を別の場所に映すのです。

試す：「そろえる」を押してください。まず点が集まり、次に鏡の高さがそろいます。2 つ目の段階で、1 つ目にはない何が起こるかを見てください。

点を集めるには、傾きを直すだけで足ります。鏡の裏にある 6 本の小さなアクチュエーターが向きを変え、18 個の像を重ねます。重なった像は明るくなりますが、鋭さは鏡 1 枚分のままです。鏡 1 枚の幅は 1.3 m しかないからです。

幅 6.5 m の 1 枚の鏡として働くには、高さもそろっていなければなりません。鏡が \(p\) だけ後ろにあると、光は往復で \(2p\) だけ余分に進みます。それが波長の半分になると、ほかの波が山のところへ谷が届き、中心の光を強めるどころか弱めてしまいます。

高さがそろうと、18 の波が強め合います。像の中心は、ばらばらの 18 本の光を重ねたときの 18 倍の明るさになり、幅は 5 分の 1 になります。完全な鏡と比べた中心の明るさを、ストレール比といいます。

どこまでそろえればよいのでしょうか。高さの誤差がでたらめで、二乗平均平方根が \(\sigma\) のとき、中心の明るさは \(e^{-(4\pi\sigma/\lambda)^2}\) 倍に下がります。ジェイムズ・ウェッブ宇宙望遠鏡の目標は、波長 2 µm で 0.8 でした。鏡は約 50 ナノメートルの細かさで合わせてあります。髪の毛の太さの 1000 分の 1 より小さい値です。アクチュエーターは 10 ナノメートルより小さい刻みで動かせます。""",
 [('The wave in direction u','方向 u へ進む波',r"\begin{aligned}U(\mathbf u)&=\sum_{m=1}^{18}h\bigl(\mathbf u-\mathbf s_m\bigr)\,e^{i\varphi_m}\\\varphi_m&=\tfrac{2\pi}{\lambda}\,(2p_m-\mathbf u\cdot\mathbf c_m)\end{aligned}"),
  ('Strehl ratio, spots stacked','ストレール比（点が重なったとき）',r"S=\Bigl|\tfrac1{18}\sum_{m}e^{4\pi i\,p_m/\lambda}\Bigr|^2"),
  ('Average for random errors','でたらめな誤差についての平均',r"\begin{aligned}\langle S\rangle&=q+\tfrac1{18}(1-q)\\q&=e^{-(4\pi\sigma/\lambda)^2}\end{aligned}")],
 r'With height errors of \(\sigma=50\) nm at \(\lambda=2\ \mu\mathrm m\), \(4\pi\sigma/\lambda=0.314\) and the peak is \(e^{-0.0987}=0.906\) of a perfect one, or \(0.911\) with the small floor of \(1/18\) added in. At 100 nm it is \(0.69\), and at 300 nm only \(0.08\), hardly more than the \(1/18=0.056\) that eighteen unrelated beams would give. The perfect image at \(2\ \mu\mathrm m\) is \(0.067\) seconds of arc wide at half its peak; one segment alone gives \(0.28\).',
 r'高さの誤差が \(\sigma=50\) nm、\(\lambda=2\ \mu\mathrm m\) のとき、\(4\pi\sigma/\lambda=0.314\) で、中心の明るさは完全な鏡の \(e^{-0.0987}=0.906\) 倍です。\(1/18\) の下限を加えると \(0.911\) です。100 nm では \(0.69\)、300 nm ではわずか \(0.08\) で、ばらばらの 18 本の光が与える \(1/18=0.056\) とほとんど変わりません。\(2\ \mu\mathrm m\) での完全な像の幅は、明るさが半分になるところで \(0.067\) 秒角です。鏡 1 枚だけでは \(0.28\) 秒角になります。',
 r'The image is computed for one pure wavelength and flat, perfect hexagons, without the shadows of the tripod, so it shows the six spikes of the hexagonal edges but not the smaller ones the struts add. The brightness scale is stretched strongly: the spikes are far fainter than they look. Real alignment uses broad colors, spectra and pictures taken out of focus to measure the heights, since a single wavelength cannot tell an error of half a wavelength from none. The random errors here are one fixed set, scaled by the sliders.',
 r'この像は、1 つの波長だけの光と、完全に平らで縁のきれいな六角形について計算しています。三脚の影は含めていないので、六角形の縁がつくる 6 本の光の筋は見えますが、支柱が加えるもっと弱い筋は現れません。明るさは強く引き伸ばしてあり、筋は実際には見た目よりはるかに暗いものです。実際の調整では、高さを測るために幅のある色の光やスペクトル、ピントをずらした像を使います。1 つの波長だけでは、半波長のずれとずれがない状態を区別できないからです。ここでの誤差は 1 組の決まった値で、スライダーで大きさだけを変えています。',
 'A segment stands exactly half a wavelength too far back. What does it do to the peak?','ある鏡が、ちょうど半波長だけ後ろにあります。中心の明るさはどうなりますか？',
 r'Nothing. Its light travels a full wavelength farther, so crest still meets crest. The harmful error is a quarter of a wavelength, which delays the wave by half a wavelength and makes the segment cancel one of the others. This is also why one color alone cannot show whether a segment is really level.',
 r'何も変わりません。光は 1 波長分だけ余分に進むので、山は山と重なったままです。害が大きいのは 4 分の 1 波長のずれです。波が半波長遅れ、ほかの鏡 1 枚分の光を打ち消してしまいます。1 つの色だけでは高さが本当にそろったか分からないのも、このためです。',
 [p('tilt','Scatter of the spots (arcsec rms)','点の散らばり（秒角、二乗平均平方根）',0,2,0.01,1.35),p('pist','Height error (nm rms)','高さの誤差（nm、二乗平均平方根）',0,600,5,300),p('lam',r'Wavelength \(\lambda\) (µm)',r'波長 \(\lambda\)（µm）',1,5,0.1,2),p('seg','Segment you control','操作する鏡の番号',1,18,1,2)]),
L('st-sunshield','3. A parasol for a cold mirror','3. 冷たい鏡のための日傘',
 r"""Anything warm glows, and at room temperature it glows mostly in the infrared, the very light this telescope is built to see. Its mirror has to be colder than 50 K, about \(-223\,^\circ\mathrm C\), while the Sun pours more than a kilowatt onto every square meter facing it.

Try: Close the fan to \(0^\circ\) and see what is lost. Then open it, and drag the start of the heat ray along the sheet.

The first defense is plain. A shiny metal sheet reflects most of what falls on it, and it radiates badly, so little heat passes from one sheet to the next across the vacuum. Five sheets sealed at their edges would settle in even steps of heat, and the last would still be at about 220 K. That is far too warm.

The trick is in the gaps. The sheets are close together in the middle and spread apart toward the edges. A heat ray trapped between two shiny sheets bounces to and fro, and because the sheets open outward each bounce turns it a little more toward the edge. After some twenty bounces on average it flies out into space, having lost only a few percent of its energy each time.

Following many such rays gives three shares for the heat a sheet sends into a gap: \(F_s\) comes back to the sheet itself, \(F_o\) is absorbed by the other one, and the rest escapes.

So each gap is a radiator. Of the heat that enters it from below, only a small fraction reaches the next sheet, and the fractions multiply. This is why adding a layer helps so much more here than it would in a sealed stack, and why five are enough: the last sheet sends less than a couple of watts toward the telescope, out of more than a hundred thousand.""",
 r"""温かいものはすべて光を出します。室温のものが出すのはほとんどが赤外線で、それはこの望遠鏡が見ようとしている光そのものです。鏡は 50 K、つまり約 \(-223\,^\circ\mathrm C\) より冷たくなければなりません。一方、太陽は、そちらを向いた面の 1 平方メートルごとに 1 キロワットを超える光を注いでいます。

試す：扇を \(0^\circ\) まで閉じて、何が失われるかを見てください。次に開いて、熱線の出発点を膜に沿ってドラッグしてください。

最初の守りは単純です。光沢のある金属の膜は、当たった光のほとんどを跳ね返し、自分からはあまり熱を出しません。そのため、真空をはさんで膜から膜へ伝わる熱はわずかです。それでも、端をふさいだ 5 枚の膜では、熱は等しい段差で下がるだけで、最後の膜は約 220 K にとどまります。これでは暖かすぎます。

工夫は隙間にあります。膜は中央では近く、端へ向かって離れています。光沢のある 2 枚の間に入った熱線は行ったり来たり跳ね返りますが、膜が外へ開いているので、跳ね返るたびに向きが少しずつ端の方へ変わります。平均で 20 回ほど跳ねると宇宙へ飛び出します。そのたびに失うエネルギーは数パーセントだけです。

こうした熱線をたくさん追うと、膜が隙間へ出した熱の行き先が 3 つに分かれます。自分に戻る割合 \(F_s\)、相手の膜が吸収する割合 \(F_o\)、残りは外へ逃げる分です。

つまり、どの隙間も放熱器になっています。下から入った熱のうち、次の膜に届くのは小さな割合だけで、その割合が掛け合わされていきます。膜を 1 枚増やす効果が、ふさいだ場合よりずっと大きいのはこのためです。5 枚で足りる理由もここにあります。最後の膜が望遠鏡の側へ出す熱は、受け取った 10 万ワット以上のうち、2 ワットに届きません。""",
 [('Heat radiated by a sheet','膜が放射する熱',r"q=\varepsilon\sigma T^4"),
  ('Between two sealed sheets','ふさいだ 2 枚の膜の間',r"q=\frac{\sigma(T_1^4-T_2^4)}{2/\varepsilon-1}"),
  ('Last sheet of a sealed stack','ふさいだ膜の最後の温度',r"T_N=\frac{T_1}{\bigl[1+(N-1)(2-\varepsilon)\bigr]^{1/4}}"),
  ('Energy left after n bounces','n 回反射した後のエネルギー',r"\frac{E_n}{E_0}=(1-\varepsilon)^n"),
  ('Balance of sheet i','膜 i のつり合い',r"\begin{aligned}\varepsilon\sigma T_i^4\,(2-2F_s)&=\varepsilon\sigma T_{i-1}^4F_o\\&\quad{}+\varepsilon\sigma T_{i+1}^4F_o\end{aligned}")],
 r'With sheets of emittance \(\varepsilon=0.03\) opened by \(3^\circ\) each, 60 percent of the heat rays in a gap escape sideways, and the five sheets settle at about 380, 229, 138, 83 and 48 K. The sunny sheet takes in 121 kW and the last one sends 1.5 W toward the telescope. Sealed at the edges, the same five sheets would stop at \(383/[1+4(1.97)]^{1/4}=222\) K. For the real shield the sheets are quoted as running from 383 K on the hottest sheet to 36 K at the coldest spot of the last.',
 r'放射率 \(\varepsilon=0.03\) の膜を 1 枚ごとに \(3^\circ\) ずつ開くと、隙間に入った熱線の 60 パーセントが横へ逃げます。5 枚の膜の温度は約 380、229、138、83、48 K に落ち着きます。日の当たる膜は 121 kW を吸収し、最後の膜が望遠鏡の側へ出すのは 1.5 W です。同じ 5 枚の端をふさぐと、\(383/[1+4(1.97)]^{1/4}=222\) K で止まります。実物では、いちばん熱い膜で 383 K、最後の膜のいちばん冷たい場所で 36 K とされています。',
 r'The model treats each gap as a long wedge, 7 m from the middle to the edge and 5 cm wide in the middle, with mirror-like sheets of one even temperature and one emittance. Real sheets are hotter near the middle than at the edges, and their emittance falls as they get colder, which helps further. The sunny face is given an absorptance of 0.54 and an emittance of 0.60, chosen so that the first sheet settles near its quoted 383 K. Heat carried down cables, tower and wiring is left out; in the real telescope it matters at the last watt.',
 r'この計算では、隙間を長いくさび形とみなします。中央から端までは 7 m、中央の幅は 5 cm で、膜は鏡のように反射し、1 枚の中で温度と放射率は一様とします。実際の膜は端より中央の方が熱く、冷えるほど放射率が下がるので、さらに有利になります。日の当たる面は、吸収率を 0.54、放射率を 0.60 としました。1 枚目の温度が公表値の 383 K に近くなるように選んだ値です。ケーブルや塔、配線を伝わる熱は省いています。実際の望遠鏡では、最後の 1 ワットのところで問題になります。',
 'Why not simply press the five sheets together into one thick, well-insulated blanket?','5 枚の膜を重ねて、断熱のよい厚い毛布にしてしまわないのはなぜですか？',
 r'Insulation only slows heat down. In a steady state everything that enters a sealed blanket must come out on the cold side. Open gaps give the heat another way out: most of it leaves sideways into space before it ever reaches the telescope.',
 r'断熱材は、熱の進みを遅くするだけです。温度が落ち着いた状態では、ふさいだ毛布に入った熱は、すべて冷たい側から出てきます。開いた隙間は、熱に別の出口を与えます。ほとんどの熱は、望遠鏡に届く前に横から宇宙へ出ていくのです。',
 [p('n','Number of sheets','膜の枚数',1,7,1,5),p('th','Angle between neighboring sheets (°)','隣り合う膜の間の角度（°）',0,5,0.1,3),p('eps',r'Emittance \(\varepsilon\) of the shiny faces',r'光沢面の放射率 \(\varepsilon\)',0.02,0.1,0.005,0.03)])])
