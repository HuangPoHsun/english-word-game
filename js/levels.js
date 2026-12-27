/* ════════════════════════════════════════════
   levels.js — 題庫（國小755 + 國中583 + 高中150 + 多益75/72）
   ════════════════════════════════════════════ */

const Levels = (() => {

  // 快速建立題目物件（只保留單字和中文，多餘音標參數自動忽略）
  function mk(word, tl) {
    return { word, translation: tl };
  }

  // ══════════════════════════════════════════
  // 國小單字：短母音（150 題）
  // 干擾原則：/æ/↔/ɛ/↔/ɪ/↔/ɒ/↔/ʌ/
  // ══════════════════════════════════════════
  const elementary = [
    // 人物職業
    mk('teacher','老師'), mk('student','學生'), mk('doctor','醫生'),
    mk('nurse','護理師'), mk('driver','司機'), mk('farmer','農夫'), mk('cook','廚師'),
    // 身體部位
    mk('head','頭'), mk('hair','頭髮'), mk('eye','眼睛'), mk('nose','鼻子'),
    mk('mouth','嘴巴'), mk('ear','耳朵'), mk('hand','手'), mk('leg','腿'), mk('foot','腳'),
    // 服裝
    mk('hat','帽子'), mk('glasses','眼鏡'), mk('shirt','襯衫'), mk('shorts','短褲'),
    mk('pants','長褲'), mk('skirt','裙子'), mk('dress','洋裝'),
    mk('socks','襪子'), mk('shoes','鞋子'), mk('boots','靴子'),
    // 動物
    mk('bear','熊'), mk('dog','狗'), mk('cat','貓'), mk('bird','鳥'),
    mk('rabbit','兔子'), mk('frog','青蛙'), mk('fish','魚'), mk('chicken','雞'),
    mk('turtle','烏龜'), mk('lion','獅子'), mk('tiger','老虎'), mk('monkey','猴子'),
    mk('giraffe','長頸鹿'), mk('fox','狐狸'), mk('zebra','斑馬'),
    mk('pig','豬'), mk('elephant','大象'),
    // 物品
    mk('pen','筆'), mk('pencil','鉛筆'), mk('eraser','橡皮擦'), mk('ruler','尺'),
    mk('book','書'), mk('bag','袋子'), mk('desk','桌子'), mk('chair','椅子'),
    mk('door','門'), mk('window','窗戶'), mk('sofa','沙發'), mk('bed','床'),
    mk('lamp','燈'), mk('clock','時鐘'), mk('cup','杯子'),
    mk('ball','球'), mk('kite','風箏'), mk('robot','機器人'), mk('map','地圖'), mk('box','箱子'),
    // 天氣自然
    mk('sun','太陽'), mk('cloud','雲'), mk('wind','風'), mk('rain','雨'),
    mk('snow','雪'), mk('flower','花'), mk('tree','樹'), mk('grass','草'), mk('river','河'),
    // 交通
    mk('bike','腳踏車'), mk('car','汽車'), mk('bus','公車'),
    mk('train','火車'), mk('taxi','計程車'),
    // 食物飲料
    mk('breakfast','早餐'), mk('lunch','午餐'), mk('dinner','晚餐'),
    mk('cookie','餅乾'), mk('candy','糖果'), mk('hamburger','漢堡'),
    mk('pizza','比薩'), mk('bread','麵包'), mk('cake','蛋糕'),
    mk('rice','飯'), mk('noodles','麵'), mk('egg','蛋'),
    mk('milk','牛奶'), mk('juice','果汁'), mk('water','水'), mk('tea','茶'),
    mk('apple','蘋果'), mk('banana','香蕉'), mk('grape','葡萄'), mk('peach','桃子'),
    mk('ice cream','冰淇淋'), mk('salad','沙拉'),
    // 地方
    mk('home','家'), mk('school','學校'), mk('park','公園'), mk('zoo','動物園'),
    mk('kitchen','廚房'), mk('bedroom','臥室'), mk('garden','花園'), mk('store','商店'),
    // 顏色
    mk('black','黑色'), mk('white','白色'), mk('red','紅色'), mk('orange','橘色'),
    mk('yellow','黃色'), mk('green','綠色'), mk('blue','藍色'),
    mk('purple','紫色'), mk('pink','粉紅色'), mk('brown','咖啡色'), mk('gray','灰色'),
    // 動詞
    mk('run','跑'), mk('walk','走路'), mk('swim','游泳'), mk('jump','跳'),
    mk('dance','跳舞'), mk('sing','唱歌'), mk('write','寫'), mk('read','閱讀'),
    mk('eat','吃'), mk('drink','喝'), mk('smile','微笑'), mk('cry','哭'),
    mk('draw','畫圖'), mk('look','看'), mk('listen','聽'),
    mk('hold','拿'), mk('put','放'), mk('sit','坐'), mk('stand','站'),
    // 形容詞
    mk('big','大的'), mk('small','小的'), mk('tall','高的'), mk('short','矮的'),
    mk('long','長的'), mk('fast','快的'), mk('slow','慢的'),
    mk('happy','開心的'), mk('sad','傷心的'), mk('angry','生氣的'),
    mk('hot','熱的'), mk('cold','冷的'), mk('clean','乾淨的'), mk('dirty','髒的'),
    mk('hungry','餓的'), mk('tired','累的'), mk('sick','生病的'),
    // 家人
    mk('father','爸爸'), mk('mother','媽媽'), mk('brother','兄弟'), mk('sister','姊妹'),
    mk('grandpa','爺爺'), mk('grandma','奶奶'), mk('baby','寶寶'), mk('friend','朋友'),
    mk('boy','男孩'), mk('girl','女孩'), mk('man','男人'), mk('woman','女人'),
    // 數字
    mk('one','一'), mk('two','二'), mk('three','三'), mk('four','四'), mk('five','五'),
    mk('six','六'), mk('seven','七'), mk('eight','八'), mk('nine','九'), mk('ten','十'),
    mk('eleven','十一'), mk('twelve','十二'), mk('twenty','二十'), mk('hundred','一百'),
    // 時間
    mk('today','今天'), mk('tomorrow','明天'), mk('yesterday','昨天'),
    mk('morning','早上'), mk('afternoon','下午'), mk('evening','傍晚'), mk('night','夜晚'),
    mk('monday','星期一'), mk('tuesday','星期二'), mk('wednesday','星期三'),
    mk('thursday','星期四'), mk('friday','星期五'), mk('saturday','星期六'), mk('sunday','星期日'),
    mk('january','一月'), mk('february','二月'), mk('march','三月'), mk('april','四月'),
    mk('may','五月'), mk('june','六月'), mk('july','七月'), mk('august','八月'),
    mk('september','九月'), mk('october','十月'), mk('november','十一月'), mk('december','十二月'),
    mk('spring','春天'), mk('summer','夏天'), mk('fall','秋天'), mk('winter','冬天'),
    mk('birthday','生日'), mk('holiday','假日'), mk('weekend','週末'),
    // 學校科目
    mk('english','英文'), mk('math','數學'), mk('music','音樂'), mk('art','美術'),
    mk('science','科學'), mk('history','歷史'), mk('class','班級'), mk('homework','功課'),
    mk('question','問題'), mk('answer','答案'), mk('test','考試'), mk('library','圖書館'),
    mk('classroom','教室'), mk('playground','操場'),
    // 運動
    mk('baseball','棒球'), mk('basketball','籃球'), mk('soccer','足球'), mk('tennis','網球'),
    mk('badminton','羽球'), mk('table tennis','桌球'), mk('game','遊戲'), mk('team','隊伍'),
    mk('win','贏'), mk('lose','輸'), mk('kick','踢'), mk('throw','丟'), mk('catch','接'),
    // 更多動物
    mk('horse','馬'), mk('cow','牛'), mk('sheep','羊'), mk('goat','山羊'), mk('duck','鴨子'),
    mk('mouse','老鼠'), mk('snake','蛇'), mk('bee','蜜蜂'), mk('ant','螞蟻'),
    mk('butterfly','蝴蝶'), mk('spider','蜘蛛'), mk('whale','鯨魚'), mk('shark','鯊魚'),
    mk('penguin','企鵝'), mk('panda','貓熊'), mk('koala','無尾熊'), mk('kangaroo','袋鼠'),
    mk('owl','貓頭鷹'), mk('bat','蝙蝠'), mk('crab','螃蟹'), mk('shrimp','蝦子'),
    // 更多食物
    mk('orange juice','柳橙汁'), mk('strawberry','草莓'), mk('watermelon','西瓜'),
    mk('pineapple','鳳梨'), mk('lemon','檸檬'), mk('mango','芒果'), mk('pear','梨子'),
    mk('tomato','番茄'), mk('potato','馬鈴薯'), mk('carrot','紅蘿蔔'), mk('corn','玉米'),
    mk('soup','湯'), mk('sandwich','三明治'), mk('cheese','起司'), mk('butter','奶油'),
    mk('sugar','糖'), mk('salt','鹽'), mk('chocolate','巧克力'), mk('popcorn','爆米花'),
    mk('dumpling','水餃'), mk('beef','牛肉'), mk('pork','豬肉'), mk('fish ball','魚丸'),
    mk('coffee','咖啡'), mk('soda','汽水'),
    // 身體補充
    mk('face','臉'), mk('tooth','牙齒'), mk('arm','手臂'), mk('finger','手指'),
    mk('knee','膝蓋'), mk('neck','脖子'), mk('shoulder','肩膀'), mk('back','背'),
    mk('stomach','肚子'), mk('heart','心臟'),
    // 服裝補充
    mk('coat','外套'), mk('jacket','夾克'), mk('sweater','毛衣'), mk('gloves','手套'),
    mk('scarf','圍巾'), mk('belt','皮帶'), mk('watch','手錶'),     // 家與物品
    mk('living room','客廳'), mk('bathroom','浴室'), mk('table','桌子'), mk('key','鑰匙'),
    mk('phone','電話'), mk('computer','電腦'), mk('television','電視'), mk('camera','相機'),
    mk('umbrella','雨傘'), mk('towel','毛巾'), mk('soap','肥皂'), mk('mirror','鏡子'),
    mk('picture','圖片'), mk('toy','玩具'), mk('doll','娃娃'), mk('card','卡片'),
    mk('gift','禮物'), mk('money','錢'), mk('letter','信'), mk('paper','紙'),
    // 自然補充
    mk('sky','天空'), mk('moon','月亮'), mk('star','星星'), mk('earth','地球'),
    mk('sea','海'), mk('beach','海灘'), mk('mountain','山'), mk('forest','森林'),
    mk('lake','湖'), mk('island','島'), mk('rainbow','彩虹'), mk('fire','火'),
    mk('ice','冰'), mk('rock','石頭'), mk('sand','沙子'),
    // 地方補充
    mk('hospital','醫院'), mk('bank','銀行'), mk('market','市場'), mk('restaurant','餐廳'),
    mk('movie theater','電影院'), mk('station','車站'), mk('airport','機場'),
    mk('farm','農場'), mk('city','城市'), mk('town','城鎮'), mk('street','街道'),
    mk('bridge','橋'), mk('building','大樓'),
    // 交通補充
    mk('airplane','飛機'), mk('boat','船'), mk('ship','大船'), mk('motorcycle','機車'),
    mk('truck','卡車'), mk('helicopter','直升機'),
    // 動詞補充
    mk('go','去'), mk('come','來'), mk('play','玩'), mk('sleep','睡覺'), mk('wake','醒來'),
    mk('open','打開'), mk('close','關閉'), mk('buy','買'), mk('sell','賣'),
    mk('make','做'), mk('wash','洗'), mk('help','幫忙'), mk('love','愛'), mk('like','喜歡'), mk('want','想要'),
    mk('need','需要'), mk('see','看見'), mk('hear','聽見'), mk('talk','說話'),
    mk('say','說'), mk('ask','問'), mk('teach','教'), mk('learn','學習'),
    mk('study','讀書'), mk('work','工作'), mk('drive','開車'), mk('fly','飛'),
    mk('climb','爬'), mk('push','推'), mk('pull','拉'),
    mk('stop','停'), mk('wait','等'), mk('start','開始'), mk('finish','完成'),
    // 形容詞補充
    mk('good','好的'), mk('bad','壞的'), mk('new','新的'), mk('old','舊的'),
    mk('young','年輕的'), mk('strong','強壯的'), mk('weak','弱的'), mk('easy','簡單的'),
    mk('hard','困難的'), mk('funny','好笑的'), mk('cute','可愛的'), mk('pretty','漂亮的'),
    mk('beautiful','美麗的'), mk('quiet','安靜的'), mk('loud','大聲的'), mk('busy','忙的'),
    mk('free','有空的'), mk('ready','準備好的'), mk('sorry','抱歉的'), mk('thank','謝謝'),
    mk('please','請'), mk('hello','你好'), mk('goodbye','再見'), mk('yes','是的'), mk('no','不是'),
    // 人與稱呼補充
    mk('people','人們'), mk('child','小孩'), mk('children','孩子們'), mk('kid','小朋友'),
    mk('classmate','同學'), mk('neighbor','鄰居'), mk('visitor','訪客'), mk('king','國王'),
    mk('queen','女王'), mk('prince','王子'), mk('princess','公主'), mk('hero','英雄'),
    mk('singer','歌手'), mk('actor','演員'), mk('artist','藝術家'), mk('writer','作家'),
    mk('police officer','警察'), mk('firefighter','消防員'), mk('pilot','飛行員'),
    mk('scientist','科學家'), mk('worker','工人'), mk('baker','麵包師傅'),
    // 身體與健康
    mk('thumb','大拇指'), mk('toe','腳趾'), mk('chin','下巴'), mk('cheek','臉頰'),
    mk('forehead','額頭'), mk('lip','嘴唇'), mk('tongue','舌頭'), mk('bone','骨頭'),
    mk('blood','血'), mk('brain','大腦'), mk('fever','發燒'), mk('cough','咳嗽'),
    mk('headache','頭痛'), mk('toothache','牙痛'), mk('stomachache','肚子痛'),
    mk('medicine','藥'), mk('bandage','繃帶'), mk('healthy','健康的'),
    // 食物補充二
    mk('snack','點心'), mk('fruit','水果'), mk('vegetable','蔬菜'),
    mk('onion','洋蔥'), mk('garlic','大蒜'), mk('ginger','薑'), mk('cabbage','高麗菜'),
    mk('lettuce','萵苣'), mk('cucumber','小黃瓜'), mk('mushroom','蘑菇'), mk('bean','豆子'),
    mk('peanut','花生'), mk('walnut','核桃'), mk('honey','蜂蜜'), mk('jam','果醬'),
    mk('yogurt','優格'), mk('pudding','布丁'), mk('jelly','果凍'), mk('pie','派'),
    mk('steak','牛排'), mk('sausage','香腸'), mk('bacon','培根'), mk('ham','火腿'),
    mk('tofu','豆腐'), mk('seaweed','海苔'), mk('lemonade','檸檬水'), mk('milk tea','奶茶'),
    mk('hot pot','火鍋'), mk('fried rice','炒飯'),     // 動物補充二
    mk('deer','鹿'), mk('wolf','狼'), mk('hippo','河馬'),
    mk('crocodile','鱷魚'), mk('dinosaur','恐龍'), mk('dolphin','海豚'), mk('octopus','章魚'),
    mk('jellyfish','水母'), mk('starfish','海星'), mk('snail','蝸牛'), mk('worm','蟲'),
    mk('mosquito','蚊子'), mk('dragonfly','蜻蜓'), mk('ladybug','瓢蟲'),
    mk('squirrel','松鼠'), mk('hedgehog','刺蝟'), mk('donkey','驢子'), mk('camel','駱駝'),
    mk('ostrich','鴕鳥'), mk('peacock','孔雀'), mk('eagle','老鷹'), mk('parrot','鸚鵡'),
    mk('swan','天鵝'), mk('turkey','火雞'), mk('rooster','公雞'), mk('hen','母雞'),
    // 自然補充二
    mk('storm','暴風雨'), mk('thunder','雷'), mk('lightning','閃電'),
    mk('fog','霧'), mk('wave','波浪'), mk('waterfall','瀑布'), mk('cave','洞穴'),
    mk('desert','沙漠'), mk('valley','山谷'), mk('field','田野'), mk('leaf','葉子'),
    mk('branch','樹枝'), mk('root','根'), mk('seed','種子'),     mk('rose','玫瑰'), mk('sunflower','向日葵'), mk('tulip','鬱金香'),
    // 學校補充
    mk('pencil case','鉛筆盒'), mk('notebook','筆記本'), mk('dictionary','字典'),
    mk('globe','地球儀'), mk('blackboard','黑板'), mk('chalk','粉筆'), mk('glue','膠水'),
    mk('scissors','剪刀'), mk('tape','膠帶'), mk('sticker','貼紙'), mk('stamp','印章'),
    mk('envelope','信封'), mk('magazine','雜誌'), mk('newspaper','報紙'), mk('story','故事'),
    mk('poem','詩'), mk('song','歌曲'), mk('movie','電影'), mk('cartoon','卡通'),
    // 家補充二
    mk('roof','屋頂'), mk('floor','地板'), mk('wall','牆'), mk('stairs','樓梯'),
    mk('curtain','窗簾'), mk('carpet','地毯'), mk('pillow','枕頭'),
    mk('blanket','毯子'), mk('shelf','架子'), mk('drawer','抽屜'), mk('closet','衣櫃'),
    mk('refrigerator','冰箱'), mk('oven','烤箱'), mk('sink','水槽'), mk('bathtub','浴缸'),
    mk('toilet','馬桶'), mk('shower','淋浴'), mk('toothbrush','牙刷'), mk('toothpaste','牙膏'),
    mk('comb','梳子'), mk('shampoo','洗髮精'),
    // 服裝補充二
    mk('cap','鴨舌帽'), mk('tie','領帶'), mk('ring','戒指'), mk('necklace','項鍊'),
    mk('earring','耳環'), mk('bracelet','手鍊'), mk('uniform','制服'), mk('pajamas','睡衣'),
    mk('swimsuit','泳衣'), mk('raincoat','雨衣'), mk('sneakers','運動鞋'), mk('sandals','涼鞋'),
    mk('slippers','拖鞋'), mk('backpack','背包'), mk('wallet','皮夾'), mk('sunglasses','太陽眼鏡'),
    // 交通補充二
    mk('subway','捷運'), mk('scooter','速克達'), mk('bicycle','自行車'), mk('ambulance','救護車'),
    mk('fire truck','消防車'), mk('police car','警車'), mk('school bus','校車'),
    mk('traffic light','紅綠燈'), mk('crosswalk','斑馬線'), mk('sidewalk','人行道'),
    mk('parking lot','停車場'), mk('gas station','加油站'),
    // 地方補充二
    mk('museum','博物館'), mk('aquarium','水族館'), mk('amusement park','遊樂園'),
    mk('swimming pool','游泳池'), mk('gym','健身房'), mk('post office','郵局'),
    mk('fire station','消防局'), mk('police station','警察局'), mk('temple','廟'),
    mk('church','教堂'), mk('castle','城堡'), mk('tent','帳篷'), mk('camp','營地'),
    mk('picnic','野餐'), mk('barbecue','烤肉'),
    // 動詞補充二
    mk('arrive','抵達'), mk('leave','離開'), mk('enter','進入'), mk('cross','穿越'),
    mk('follow','跟隨'), mk('meet','遇見'), mk('visit','拜訪'), mk('invite','邀請'),
    mk('share','分享'), mk('borrow','借入'), mk('lend','借出'), mk('return','歸還'),
    mk('keep','保留'), mk('find','找到'), mk('hide','躲藏'),
    mk('seek','尋找'), mk('chase','追趕'), mk('escape','逃跑'), mk('fight','打架'),
    mk('practice','練習'), mk('prepare','準備'), mk('remember','記得'),
    mk('forget','忘記'), mk('understand','了解'), mk('believe','相信'), mk('hope','希望'),
    mk('wish','許願'), mk('dream','作夢'), mk('laugh','大笑'), mk('shout','喊叫'),
    mk('whisper','耳語'), mk('kiss','親吻'), mk('hug','擁抱'),     mk('bow','鞠躬'), mk('clap','拍手'), mk('paint','畫畫'),
    mk('color','著色'), mk('cut','剪'), mk('fold','摺'),     mk('untie','解開'), mk('wear','穿'), mk('take off','脫下'), mk('put on','穿上'),
    mk('turn on','打開'), mk('turn off','關掉'), mk('pick up','撿起'), mk('put down','放下'),
    // 形容詞補充二
    mk('brave','勇敢的'), mk('shy','害羞的'), mk('kind','親切的'), mk('friendly','友善的'),
    mk('polite','有禮貌的'), mk('rude','沒禮貌的'), mk('honest','誠實的'), mk('smart','聰明的'),
    mk('silly','傻的'), mk('serious','嚴肅的'), mk('proud','驕傲的'), mk('nervous','緊張的'),
    mk('excited','興奮的'), mk('surprised','驚訝的'), mk('worried','擔心的'), mk('bored','無聊的'),
    mk('interested','有興趣的'), mk('famous','有名的'), mk('popular','受歡迎的'),
    mk('important','重要的'), mk('special','特別的'), mk('different','不同的'),
    mk('same','相同的'), mk('full','滿的'), mk('empty','空的'), mk('heavy','重的'),
    mk('light','輕的'), mk('thick','厚的'), mk('thin','薄的'), mk('wide','寬的'),
    mk('narrow','窄的'), mk('deep','深的'), mk('shallow','淺的'), mk('high','高的'),
    mk('low','低的'), mk('near','近的'), mk('far','遠的'), mk('early','早的'),
    mk('late','晚的'), mk('quick','快的'), mk('careful','小心的'),
    mk('safe','安全的'), mk('dangerous','危險的'), mk('bright','明亮的'), mk('dark','黑暗的'),
    mk('warm','溫暖的'), mk('cool','涼爽的'), mk('wet','濕的'), mk('dry','乾的'),
    mk('soft','柔軟的'), mk('smooth','光滑的'), mk('rough','粗糙的'),
    mk('sweet','甜的'), mk('sour','酸的'), mk('bitter','苦的'), mk('spicy','辣的'),
    mk('salty','鹹的'), mk('delicious','美味的'), mk('fresh','新鮮的'), mk('cheap','便宜的'),
    mk('expensive','貴的'), mk('rich','富有的'), mk('poor','貧窮的'), mk('lucky','幸運的'),
    // 方向與位置
    mk('left','左邊'), mk('right','右邊'), mk('front','前面'),     mk('top','上面'), mk('bottom','下面'), mk('inside','裡面'), mk('outside','外面'),
    mk('north','北'), mk('south','南'), mk('east','東'), mk('west','西'),
    mk('here','這裡'), mk('there','那裡'), mk('where','哪裡'), mk('when','何時'),
    mk('why','為什麼'), mk('how','如何'), mk('what','什麼'), mk('who','誰'),
    // 節日與活動
    mk('christmas','聖誕節'), mk('halloween','萬聖節'), mk('new year','新年'),
    mk('mother day','母親節'), mk('father day','父親節'), mk('teacher day','教師節'),
    mk('party','派對'), mk('concert','音樂會'), mk('festival','節慶'), mk('parade','遊行'),
    mk('fireworks','煙火'), mk('balloon','氣球'), mk('candle','蠟燭'), mk('flag','旗子'),
  ].map(q => ({ ...q, level: 'elementary' }));

  // ══════════════════════════════════════════
  // 國中單字：長母音（150 題）
  // ══════════════════════════════════════════
  const middle = [
    // 身體（進階）
    mk('shoulder','肩膀'), mk('finger','手指'), mk('tooth','牙齒'),
    mk('stomach','胃'), mk('neck','脖子'), mk('knee','膝蓋'), mk('arm','手臂'),
    // 動作（進階）
    mk('hear','聽見'), mk('smell','聞'), mk('touch','觸碰'),
    mk('think','思考'), mk('brush','刷'), mk('pick','挑選'), mk('point','指出'),
    mk('talk','談話'), mk('tell','告訴'), mk('share','分享'),
    // 時間
    mk('morning','早晨'), mk('afternoon','下午'), mk('evening','傍晚'),
    mk('yesterday','昨天'), mk('tomorrow','明天'), mk('tonight','今晚'),
    mk('birthday','生日'), mk('holiday','節日'), mk('weekend','週末'),
    mk('spring','春天'), mk('summer','夏天'), mk('autumn','秋天'), mk('winter','冬天'),
    mk('minute','分鐘'), mk('hour','小時'),
    // 家庭用品
    mk('telephone','電話'), mk('fan','電風扇'), mk('refrigerator','冰箱'),
    mk('wall','牆壁'), mk('towel','毛巾'), mk('piano','鋼琴'),
    mk('radio','收音機'), mk('television','電視'), mk('computer','電腦'),
    mk('restroom','廁所'), mk('living room','客廳'), mk('bathroom','浴室'),
    mk('dining room','飯廳'),
    // 食物（進階）
    mk('pork','豬肉'), mk('beef','牛肉'), mk('steak','牛排'),
    mk('sugar','糖'), mk('cheese','起士'), mk('salt','鹽巴'),
    mk('snack','點心'), mk('chocolate','巧克力'), mk('butter','奶油'),
    mk('tomato','番茄'), mk('pineapple','鳳梨'), mk('strawberry','草莓'),
    mk('watermelon','西瓜'), mk('mango','芒果'), mk('guava','芭樂'),
    mk('kiwi','奇異果'), mk('papaya','木瓜'), mk('lemon','檸檬'),
    mk('soup','湯'), mk('spoon','湯匙'), mk('fork','叉子'), mk('knife','刀'), mk('bowl','碗'),
    // 學校（進階）
    mk('classroom','教室'), mk('playground','操場'),
    mk('blackboard','黑板'), mk('chalk','粉筆'), mk('notebook','筆記本'),
    mk('homework','家庭作業'), mk('test','測驗'), mk('dictionary','字典'),
    mk('scissors','剪刀'), mk('glue','膠水'),
    // 人物描述
    mk('pretty','漂亮的'), mk('handsome','英俊的'), mk('strong','強壯的'),
    mk('healthy','健康的'), mk('friendly','友善的'), mk('polite','有禮貌的'),
    mk('shy','害羞的'), mk('lazy','懶惰的'), mk('smart','聰明的'),
    mk('careful','小心的'), mk('honest','誠實的'), mk('brave','勇敢的'),
    mk('curious','好奇的'),
    // 運動嗜好
    mk('soccer','足球'), mk('basketball','籃球'), mk('baseball','棒球'),
    mk('tennis','網球'), mk('volleyball','排球'), mk('badminton','羽毛球'),
    mk('game','遊戲'), mk('toy','玩具'), mk('ticket','票'), mk('comic','漫畫'),
    mk('music','音樂'), mk('movie','電影'), mk('hobby','嗜好'),
    // 職業
    mk('waiter','服務生'), mk('waitress','女服務生'), mk('fisherman','漁夫'),
    mk('businessman','商人'), mk('fireman','消防員'), mk('soldier','軍人'),
    mk('singer','歌手'), mk('worker','工人'), mk('writer','作家'), mk('leader','領導人'),
    // 節慶
    mk('costume','服裝'), mk('pumpkin','南瓜'), mk('ghost','鬼'),
    mk('mask','面具'), mk('present','禮物'), mk('reindeer','馴鹿'),
    mk('firecracker','鞭炮'), mk('dragon boat','龍舟'), mk('moon cake','月餅'),
    // 地方（進階）
    mk('library','圖書館'), mk('bookstore','書店'), mk('museum','博物館'),
    mk('restaurant','餐廳'), mk('hospital','醫院'), mk('office','辦公室'),
    mk('factory','工廠'), mk('church','教堂'), mk('hotel','飯店'),
    mk('bakery','麵包店'), mk('market','市場'), mk('bank','銀行'),
    mk('post office','郵局'),
    // 自然（進階）
    mk('beach','海灘'), mk('mountain','山'), mk('sea','海洋'),
    mk('island','島'), mk('lake','湖'), mk('rainbow','彩虹'),
    mk('typhoon','颱風'), mk('umbrella','雨傘'), mk('star','星星'),
    // 交通（進階）
    mk('airplane','飛機'), mk('ship','船'), mk('truck','卡車'),
    mk('motorcycle','摩托車'), mk('bridge','橋'), mk('station','車站'),
    mk('airport','機場'),
    // 家庭（進階）
    mk('grandfather','爺爺'), mk('grandmother','奶奶'),
    mk('husband','丈夫'), mk('wife','妻子'), mk('uncle','叔叔'), mk('aunt','阿姨'),
    mk('cousin','表兄弟姊妹'),
    // 國中擴充：日常生活
    mk('experience','經驗'), mk('memory','記憶'), mk('future','未來'), mk('past','過去'),
    mk('chance','機會'), mk('choice','選擇'), mk('decision','決定'),
    mk('mistake','錯誤'), mk('problem','問題'), mk('reason','理由'), mk('result','結果'),
    mk('success','成功'), mk('failure','失敗'), mk('effort','努力'), mk('habit','習慣'),
    mk('health','健康'), mk('exercise','運動'), mk('energy','能量'), mk('power','力量'),
    mk('strength','力氣'), mk('speed','速度'), mk('weight','重量'), mk('height','高度'),
    mk('distance','距離'), mk('direction','方向'), mk('position','位置'), mk('size','尺寸'),
    mk('shape','形狀'), mk('color','顏色'), mk('sound','聲音'), mk('voice','嗓音'),
    mk('noise','噪音'), mk('silence','安靜'), mk('light','光線'), mk('shadow','影子'),
    mk('temperature','溫度'), mk('weather','天氣'), mk('season','季節'), mk('climate','氣候'),
    // 學習與學校
    mk('subject','科目'), mk('lesson','課程'), mk('chapter','章節'), mk('paragraph','段落'),
    mk('sentence','句子'), mk('grammar','文法'), mk('vocabulary','字彙'), mk('pronunciation','發音'),
    mk('meaning','意思'), mk('example','例子'), mk('exercise book','習作'), mk('report','報告'),
    mk('project','專題'), mk('speech','演講'), mk('discussion','討論'), mk('opinion','意見'),
    mk('idea','想法'), mk('thought','思考'), mk('knowledge','知識'), mk('skill','技能'),
    mk('ability','能力'), mk('talent','天賦'), mk('grade','成績'), mk('score','分數'),
    mk('prize','獎品'), mk('award','獎項'), mk('competition','比賽'), mk('contest','競賽'),
    mk('teamwork','團隊合作'), mk('member','成員'), mk('partner','夥伴'),
    mk('principal','校長'), mk('classmate','同學'), mk('senior','學長姊'), mk('junior','學弟妹'),
    // 社會與職業
    mk('society','社會'), mk('culture','文化'), mk('history','歷史'), mk('tradition','傳統'),
    mk('custom','習俗'), mk('language','語言'), mk('population','人口'), mk('government','政府'),
    mk('law','法律'), mk('rule','規則'), mk('right','權利'), mk('duty','義務'),
    mk('safety','安全'), mk('danger','危險'), mk('accident','意外'), mk('traffic','交通'),
    mk('pollution','污染'), mk('environment','環境'), mk('nature','大自然'), mk('resource','資源'),
    mk('industry','工業'), mk('agriculture','農業'), mk('business','生意'), mk('trade','貿易'),
    mk('company','公司'), mk('customer','顧客'), mk('service','服務'), mk('product','產品'),
    mk('price','價格'), mk('cost','成本'), mk('discount','折扣'), mk('advertisement','廣告'),
    mk('engineer','工程師'), mk('designer','設計師'), mk('manager','經理'), mk('secretary','秘書'),
    mk('reporter','記者'), mk('lawyer','律師'), mk('judge','法官'), mk('coach','教練'),
    mk('athlete','運動員'), mk('player','選手'), mk('audience','觀眾'), mk('visitor','訪客'),
    mk('tourist','觀光客'), mk('passenger','乘客'), mk('stranger','陌生人'), mk('neighbor','鄰居'),
    // 科技
    mk('technology','科技'), mk('internet','網路'), mk('website','網站'), mk('email','電子郵件'),
    mk('message','訊息'), mk('video','影片'), mk('photo','照片'), mk('camera','相機'),
    mk('machine','機器'), mk('robot','機器人'), mk('electricity','電'), mk('battery','電池'),
    mk('screen','螢幕'), mk('keyboard','鍵盤'), mk('mouse','滑鼠'), mk('printer','印表機'),
    mk('software','軟體'), mk('program','程式'), mk('data','資料'), mk('information','資訊'),
    mk('news','新聞'), mk('media','媒體'), mk('social media','社群媒體'), mk('online','線上的'),
    // 動詞進階
    mk('achieve','達成'), mk('improve','改善'), mk('develop','發展'), mk('create','創造'),
    mk('design','設計'), mk('produce','生產'), mk('provide','提供'), mk('support','支持'),
    mk('protect','保護'), mk('prevent','預防'), mk('reduce','減少'), mk('increase','增加'),
    mk('compare','比較'), mk('choose','選擇'), mk('decide','決定'), mk('agree','同意'),
    mk('disagree','不同意'), mk('suggest','建議'), mk('advise','勸告'), mk('warn','警告'),
    mk('promise','承諾'), mk('refuse','拒絕'), mk('accept','接受'), mk('receive','收到'),
    mk('send','寄送'), mk('deliver','遞送'), mk('prepare','準備'), mk('organize','組織'),
    mk('plan','計畫'), mk('manage','管理'), mk('control','控制'), mk('handle','處理'),
    mk('solve','解決'), mk('explain','解釋'), mk('describe','描述'), mk('introduce','介紹'),
    mk('mention','提及'), mk('announce','宣布'), mk('record','記錄'),
    mk('notice','注意到'), mk('realize','察覺'), mk('recognize','認出'), mk('remember','記得'),
    mk('forget','忘記'), mk('imagine','想像'), mk('expect','預期'), mk('hope','希望'),
    mk('wish','希望'), mk('prefer','比較喜歡'), mk('enjoy','享受'), mk('appreciate','欣賞'),
    mk('respect','尊敬'), mk('trust','信任'), mk('believe','相信'), mk('doubt','懷疑'),
    mk('worry','擔心'), mk('relax','放鬆'), mk('celebrate','慶祝'), mk('congratulate','恭喜'),
    mk('apologize','道歉'), mk('complain','抱怨'), mk('argue','爭論'), mk('discuss','討論'),
    mk('communicate','溝通'), mk('express','表達'), mk('perform','表演'), mk('practice','練習'),
    mk('compete','競爭'), mk('challenge','挑戰'), mk('succeed','成功'), mk('fail','失敗'),
    mk('continue','繼續'), mk('finish','完成'), mk('complete','完成'), mk('begin','開始'),
    mk('appear','出現'), mk('disappear','消失'), mk('exist','存在'), mk('happen','發生'),
    mk('occur','發生'), mk('belong','屬於'), mk('depend','依賴'), mk('include','包括'),
    mk('contain','包含'), mk('consist','由...組成'), mk('remain','保持'), mk('stay','停留'),
    mk('reach','到達'), mk('arrive','抵達'), mk('leave','離開'), mk('return','返回'),
    mk('travel','旅行'), mk('visit','拜訪'), mk('explore','探索'), mk('discover','發現'),
    mk('invent','發明'), mk('build','建造'), mk('repair','修理'), mk('destroy','破壞'),
    mk('damage','損壞'), mk('save','拯救'), mk('rescue','救援'), mk('escape','逃脫'),
    mk('attack','攻擊'), mk('defend','防禦'), mk('fight','戰鬥'), mk('win','獲勝'),
    mk('lose','輸掉'), mk('beat','擊敗'), mk('defeat','打敗'),     // 形容詞進階
    mk('available','可取得的'), mk('possible','可能的'), mk('impossible','不可能的'),
    mk('necessary','必要的'), mk('important','重要的'), mk('useful','有用的'),
    mk('useless','沒用的'), mk('valuable','有價值的'), mk('precious','珍貴的'),
    mk('common','常見的'), mk('rare','稀有的'), mk('popular','受歡迎的'), mk('famous','有名的'),
    mk('modern','現代的'), mk('ancient','古代的'), mk('traditional','傳統的'),
    mk('natural','天然的'), mk('artificial','人工的'), mk('local','當地的'),
    mk('international','國際的'), mk('foreign','外國的'), mk('national','國家的'),
    mk('public','公共的'), mk('private','私人的'), mk('personal','個人的'),
    mk('general','一般的'), mk('special','特別的'), mk('specific','特定的'),
    mk('certain','確定的'), mk('sure','確信的'), mk('clear','清楚的'), mk('obvious','明顯的'),
    mk('similar','相似的'), mk('different','不同的'), mk('same','相同的'), mk('equal','平等的'),
    mk('fair','公平的'), mk('unfair','不公平的'), mk('correct','正確的'), mk('wrong','錯誤的'),
    mk('true','真實的'), mk('false','虛假的'), mk('real','真正的'), mk('fake','假的'),
    mk('serious','嚴重的'), mk('dangerous','危險的'), mk('safe','安全的'),
    mk('comfortable','舒適的'), mk('convenient','方便的'), mk('difficult','困難的'),
    mk('easy','容易的'), mk('simple','簡單的'), mk('complex','複雜的'),
    mk('busy','忙碌的'), mk('free','自由的'), mk('ready','準備好的'), mk('prepared','準備好的'),
    mk('tired','疲累的'), mk('relaxed','放鬆的'), mk('nervous','緊張的'), mk('excited','興奮的'),
    mk('surprised','驚訝的'), mk('interested','感興趣的'), mk('bored','無聊的'),
    mk('worried','擔心的'), mk('proud','自豪的'), mk('ashamed','羞愧的'),
    mk('grateful','感激的'), mk('thankful','感謝的'), mk('sorry','抱歉的'),
    mk('happy','快樂的'), mk('sad','難過的'), mk('angry','生氣的'), mk('afraid','害怕的'),
    mk('confident','有自信的'), mk('patient','有耐心的'),
    mk('careless','粗心的'), mk('responsible','負責任的'),
    mk('independent','獨立的'), mk('active','活躍的'), mk('creative','有創意的'),
    mk('kind','仁慈的'),     mk('rude','粗魯的'), mk('generous','慷慨的'), mk('selfish','自私的'),
    // 副詞與連接
    mk('always','總是'), mk('usually','通常'), mk('often','常常'), mk('sometimes','有時候'),
    mk('seldom','很少'), mk('rarely','很少'), mk('never','從不'), mk('already','已經'),
    mk('yet','尚未'), mk('still','仍然'), mk('just','剛剛'), mk('recently','最近'),
    mk('finally','終於'), mk('suddenly','突然'), mk('immediately','立刻'), mk('soon','很快'),
    mk('later','稍後'), mk('early','早'), mk('late','晚'), mk('quickly','快速地'),
    mk('slowly','慢慢地'), mk('carefully','小心地'), mk('easily','容易地'),
    mk('probably','可能'), mk('maybe','也許'), mk('perhaps','或許'), mk('certainly','當然'),
    mk('actually','事實上'), mk('especially','尤其'), mk('exactly','確切地'),
    mk('almost','幾乎'), mk('nearly','幾乎'), mk('quite','相當'), mk('rather','相當'),
    mk('really','真的'), mk('truly','真地'), mk('completely','完全地'),
    mk('totally','完全地'), mk('mainly','主要地'), mk('mostly','大多'),     // 自然與地理進階
    mk('continent','洲'), mk('ocean','海洋'), mk('river','河流'),     mk('valley','山谷'), mk('desert','沙漠'), mk('forest','森林'),
    mk('jungle','叢林'), mk('coast','海岸'),
    mk('earthquake','地震'), mk('flood','洪水'), mk('drought','乾旱'), mk('storm','暴風雨'),
    mk('thunder','雷聲'), mk('lightning','閃電'), mk('sunshine','陽光'),
    mk('moonlight','月光'), mk('planet','行星'), mk('universe','宇宙'),
    mk('space','太空'), mk('astronaut','太空人'), mk('telescope','望遠鏡'),
    // 食物與健康進階
    mk('diet','飲食'), mk('nutrition','營養'), mk('vitamin','維生素'), mk('protein','蛋白質'),
    mk('calorie','卡路里'), mk('ingredient','食材'), mk('recipe','食譜'), mk('flavor','風味'),
    mk('taste','味道'), mk('appetite','食慾'), mk('hunger','飢餓'),
    mk('thirst','口渴'), mk('disease','疾病'), mk('illness','生病'), mk('fever','發燒'),
    mk('pain','疼痛'), mk('injury','受傷'), mk('wound','傷口'), mk('treatment','治療'),
    mk('operation','手術'), mk('dentist','牙醫'), mk('surgeon','外科醫生'),
  ].map(q => ({ ...q, level: 'middle' }));

  // ══════════════════════════════════════════
  // 高中單字：雙母音 + 子音叢集（150 題）
  // ══════════════════════════════════════════
  const high = [
    // /aʊ/ ou × 20
    mk('cloud',  '雲',    '[klaʊd]',  'cl__d',  'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('hound',  '獵犬',  '[haʊnd]',  'h__nd',  'ou','/aʊ/','oi','/ɔɪ/','ea','/iː/'),
    mk('mouth',  '嘴巴',  '[maʊθ]',   'm__th',  'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('house',  '房子',  '[haʊs]',   'h__se',  'ou','/aʊ/','oi','/ɔɪ/','ea','/iː/'),
    mk('count',  '數數',  '[kaʊnt]',  'c__nt',  'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('sound',  '聲音',  '[saʊnd]',  's__nd',  'ou','/aʊ/','oi','/ɔɪ/','ea','/iː/'),
    mk('ground', '地面',  '[graʊnd]', 'gr__nd', 'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('shout',  '大喊',  '[ʃaʊt]',   'sh__t',  'ou','/aʊ/','oi','/ɔɪ/','ea','/iː/'),
    mk('about',  '關於',  '[əˈbaʊt]', '_b__t',  'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('bounce', '彈跳',  '[baʊns]',  'b__nce', 'ou','/aʊ/','oi','/ɔɪ/','ea','/iː/'),
    mk('couch',  '沙發',  '[kaʊtʃ]',  'c__ch',  'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('loud',   '大聲',  '[laʊd]',   'l__d',   'ou','/aʊ/','oi','/ɔɪ/','ea','/iː/'),
    mk('mound',  '土堆',  '[maʊnd]',  'm__nd',  'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('out',    '外面',  '[aʊt]',    '__t',    'ou','/aʊ/','oi','/ɔɪ/','ea','/iː/'),
    mk('round',  '圓形',  '[raʊnd]',  'r__nd',  'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('scout',  '偵察',  '[skaʊt]',  'sc__t',  'ou','/aʊ/','oi','/ɔɪ/','ea','/iː/'),
    mk('south',  '南方',  '[saʊθ]',   's__th',  'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('sprout', '芽',    '[spraʊt]', 'spr__t', 'ou','/aʊ/','oi','/ɔɪ/','ea','/iː/'),
    mk('trout',  '鱒魚',  '[traʊt]',  'tr__t',  'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('pout',   '噘嘴',  '[paʊt]',   'p__t',   'ou','/aʊ/','oi','/ɔɪ/','ea','/iː/'),

    // /aʊ/ ow × 15
    mk('brown',  '棕色',  '[braʊn]',  'br_wn', 'o','/aʊ/','a','/eɪ/','i','/aɪ/'),
    mk('crown',  '皇冠',  '[kraʊn]',  'cr_wn', 'o','/aʊ/','a','/eɪ/','i','/aɪ/'),
    mk('town',   '城鎮',  '[taʊn]',   't_wn',  'o','/aʊ/','a','/eɪ/','i','/aɪ/'),
    mk('down',   '向下',  '[daʊn]',   'd_wn',  'o','/aʊ/','a','/eɪ/','i','/aɪ/'),
    mk('cow',    '牛',    '[kaʊ]',    'c_w',   'o','/aʊ/','a','/eɪ/','ee','/iː/'),
    mk('owl',    '貓頭鷹','[aʊl]',    '_wl',   'o','/aʊ/','ee','/iː/','oi','/ɔɪ/'),
    mk('drown',  '溺水',  '[draʊn]',  'dr_wn', 'o','/aʊ/','a','/eɪ/','i','/aɪ/'),
    mk('frown',  '皺眉',  '[fraʊn]',  'fr_wn', 'o','/aʊ/','a','/eɪ/','i','/aɪ/'),
    mk('gown',   '禮服',  '[gaʊn]',   'g_wn',  'o','/aʊ/','a','/eɪ/','i','/aɪ/'),
    mk('howl',   '嚎叫',  '[haʊl]',   'h_wl',  'o','/aʊ/','a','/eɪ/','ee','/iː/'),
    mk('now',    '現在',  '[naʊ]',    'n_w',   'o','/aʊ/','a','/eɪ/','ee','/iː/'),
    mk('prowl',  '潛行',  '[praʊl]',  'pr_wl', 'o','/aʊ/','a','/eɪ/','i','/aɪ/'),
    mk('vowel',  '母音',  '[vaʊəl]',  'v_wel', 'o','/aʊ/','a','/eɪ/','i','/aɪ/'),
    mk('crowd',  '人群',  '[kraʊd]',  'cr_wd', 'o','/aʊ/','a','/eɪ/','i','/aɪ/'),
    mk('power',  '力量',  '[paʊər]',  'p_wer', 'o','/aʊ/','a','/eɪ/','ee','/iː/'),

    // /ɔɪ/ oi × 15
    mk('oil',    '油',    '[ɔɪl]',    '__l',   'oi','/ɔɪ/','ou','/aʊ/','oo','/uː/'),
    mk('coin',   '硬幣',  '[kɔɪn]',   'c__n',  'oi','/ɔɪ/','ou','/aʊ/','ee','/iː/'),
    mk('boil',   '煮沸',  '[bɔɪl]',   'b__l',  'oi','/ɔɪ/','ou','/aʊ/','oa','/oʊ/'),
    mk('voice',  '聲音',  '[vɔɪs]',   'v__ce', 'oi','/ɔɪ/','ou','/aʊ/','ea','/iː/'),
    mk('noise',  '噪音',  '[nɔɪz]',   'n__se', 'oi','/ɔɪ/','ou','/aʊ/','oo','/uː/'),
    mk('point',  '重點',  '[pɔɪnt]',  'p__nt', 'oi','/ɔɪ/','ou','/aʊ/','ee','/iː/'),
    mk('choice', '選擇',  '[tʃɔɪs]',  'ch__ce','oi','/ɔɪ/','ou','/aʊ/','ea','/iː/'),
    mk('join',   '加入',  '[dʒɔɪn]',  'j__n',  'oi','/ɔɪ/','ou','/aʊ/','ee','/iː/'),
    mk('soil',   '土壤',  '[sɔɪl]',   's__l',  'oi','/ɔɪ/','ou','/aʊ/','oa','/oʊ/'),
    mk('foil',   '鋁箔',  '[fɔɪl]',   'f__l',  'oi','/ɔɪ/','ou','/aʊ/','oa','/oʊ/'),
    mk('coil',   '線圈',  '[kɔɪl]',   'c__l',  'oi','/ɔɪ/','ou','/aʊ/','oa','/oʊ/'),
    mk('spoil',  '破壞',  '[spɔɪl]',  'sp__l', 'oi','/ɔɪ/','ou','/aʊ/','ea','/iː/'),
    mk('moist',  '潮濕',  '[mɔɪst]',  'm__st', 'oi','/ɔɪ/','ou','/aʊ/','ee','/iː/'),
    mk('hoist',  '吊起',  '[hɔɪst]',  'h__st', 'oi','/ɔɪ/','ou','/aʊ/','ee','/iː/'),
    mk('joint',  '關節',  '[dʒɔɪnt]', 'j__nt', 'oi','/ɔɪ/','ou','/aʊ/','ee','/iː/'),

    // /ɔɪ/ oy × 10
    mk('boy',    '男孩',  '[bɔɪ]',    'b__',   'oy','/ɔɪ/','ou','/aʊ/','ow','/oʊ/'),
    mk('toy',    '玩具',  '[tɔɪ]',    't__',   'oy','/ɔɪ/','ou','/aʊ/','ow','/oʊ/'),
    mk('enjoy',  '享受',  '[ɪnˈdʒɔɪ]','enj__', 'oy','/ɔɪ/','ou','/aʊ/','ow','/oʊ/'),
    mk('annoy',  '惱怒',  '[əˈnɔɪ]',  'ann__', 'oy','/ɔɪ/','ou','/aʊ/','ow','/oʊ/'),
    mk('royal',  '皇室',  '[ˈrɔɪəl]', 'r_yal', 'o','/ɔɪ/','ou','/aʊ/','ow','/oʊ/'),
    mk('loyal',  '忠誠',  '[ˈlɔɪəl]', 'l_yal', 'o','/ɔɪ/','ou','/aʊ/','ow','/oʊ/'),
    mk('deploy', '部署',  '[dɪˈplɔɪ]','depl__','oy','/ɔɪ/','ou','/aʊ/','ow','/oʊ/'),
    mk('destroy','毀壞',  '[dɪˈstrɔɪ]','destr__','oy','/ɔɪ/','ou','/aʊ/','ow','/oʊ/'),
    mk('employ', '僱用',  '[ɪmˈplɔɪ]','empl__','oy','/ɔɪ/','ou','/aʊ/','ow','/oʊ/'),
    mk('convoy', '護衛隊','[ˈkɒnvɔɪ]','conv__','oy','/ɔɪ/','ou','/aʊ/','ow','/oʊ/'),

    // 子音叢集 bl/br/cl/cr × 20
    mk('black',  '黑色',  '[blæk]',   '_lack', 'b','/bl/','f','/fl/','s','/sl/'),
    mk('blade',  '刀片',  '[bleɪd]',  '_lade', 'b','/bl/','f','/fl/','g','/gl/'),
    mk('blend',  '混合',  '[blɛnd]',  '_lend', 'b','/bl/','f','/fl/','s','/sl/'),
    mk('blind',  '盲的',  '[blaɪnd]', '_lind', 'b','/bl/','f','/fl/','g','/gl/'),
    mk('blood',  '血',    '[blʌd]',   '_lood', 'b','/bl/','f','/fl/','s','/sl/'),
    mk('brave',  '勇敢',  '[breɪv]',  '_rave', 'b','/br/','g','/gr/','d','/dr/'),
    mk('branch', '樹枝',  '[bræntʃ]', '_ranch','b','/br/','g','/gr/','t','/tr/'),
    mk('bright', '明亮',  '[braɪt]',  '_right','b','/br/','f','/fr/','g','/gr/'),
    mk('bring',  '帶來',  '[brɪŋ]',   '_ring', 'b','/br/','d','/dr/','g','/gr/'),
    mk('brush',  '刷',    '[brʌʃ]',   '_rush', 'b','/br/','g','/gr/','c','/cr/'),
    mk('clamp',  '夾具',  '[klæmp]',  '_lamp', 'c','/kl/','f','/fl/','s','/sl/'),
    mk('cliff',  '懸崖',  '[klɪf]',   '_liff', 'c','/kl/','b','/bl/','g','/gl/'),
    mk('climb',  '攀爬',  '[klaɪm]',  '_limb', 'c','/kl/','b','/bl/','s','/sl/'),
    mk('clock',  '時鐘',  '[klɒk]',   '_lock', 'c','/kl/','b','/bl/','f','/fl/'),
    mk('clown',  '小丑',  '[klaʊn]',  '_lown', 'c','/kl/','b','/bl/','f','/fl/'),
    mk('crack',  '裂縫',  '[kræk]',   '_rack', 'c','/kr/','t','/tr/','b','/br/'),
    mk('crane',  '起重機','[kreɪn]',  '_rane', 'c','/kr/','t','/tr/','b','/br/'),
    mk('cream',  '奶油',  '[kriːm]',  '_ream', 'c','/kr/','d','/dr/','b','/br/'),
    mk('crisp',  '脆的',  '[krɪsp]',  '_risp', 'c','/kr/','g','/gr/','d','/dr/'),
    mk('cross',  '十字',  '[krɒs]',   '_ross', 'c','/kr/','g','/gr/','b','/br/'),

    // 子音叢集 dr/fl/fr/gl/gr × 20
    mk('draft',  '草稿',  '[dræft]',  '_raft', 'd','/dr/','g','/gr/','b','/br/'),
    mk('drain',  '排水',  '[dreɪn]',  '_rain', 'd','/dr/','t','/tr/','b','/br/'),
    mk('dream',  '夢想',  '[driːm]',  '_ream', 'd','/dr/','c','/kr/','b','/br/'),
    mk('drill',  '鑽孔',  '[drɪl]',   '_rill', 'd','/dr/','g','/gr/','t','/tr/'),
    mk('drop',   '掉落',  '[drɒp]',   '_rop',  'd','/dr/','g','/gr/','c','/kr/'),
    mk('flag',   '旗子',  '[flæg]',   '_lag',  'f','/fl/','b','/bl/','s','/sl/'),
    mk('flame',  '火焰',  '[fleɪm]',  '_lame', 'f','/fl/','b','/bl/','c','/kl/'),
    mk('flash',  '閃光',  '[flæʃ]',   '_lash', 'f','/fl/','b','/bl/','s','/sl/'),
    mk('float',  '漂浮',  '[floʊt]',  '_loat', 'f','/fl/','b','/bl/','g','/gl/'),
    mk('floor',  '地板',  '[flɔːr]',  '_loor', 'f','/fl/','c','/kl/','s','/sl/'),
    mk('frame',  '框架',  '[freɪm]',  '_rame', 'f','/fr/','b','/br/','p','/pr/'),
    mk('fresh',  '新鮮',  '[frɛʃ]',   '_resh', 'f','/fr/','p','/pr/','b','/br/'),
    mk('frost',  '霜',    '[frɒst]',  '_rost', 'f','/fr/','c','/kr/','b','/br/'),
    mk('glad',   '高興',  '[glæd]',   '_lad',  'g','/gl/','b','/bl/','f','/fl/'),
    mk('glass',  '玻璃',  '[glæs]',   '_lass', 'g','/gl/','b','/bl/','c','/kl/'),
    mk('glow',   '發光',  '[gloʊ]',   '_low',  'g','/gl/','b','/bl/','f','/fl/'),
    mk('grab',   '抓',    '[græb]',   '_rab',  'g','/gr/','b','/br/','d','/dr/'),
    mk('grape',  '葡萄',  '[greɪp]',  '_rape', 'g','/gr/','t','/tr/','d','/dr/'),
    mk('grin',   '咧嘴',  '[grɪn]',   '_rin',  'g','/gr/','d','/dr/','b','/br/'),
    mk('grow',   '生長',  '[groʊ]',   '_row',  'g','/gr/','b','/br/','c','/kr/'),

    // 子音叢集 pl/pr/sl/sp/str × 20
    mk('place',  '地方',  '[pleɪs]',  '_lace', 'p','/pl/','b','/bl/','f','/fl/'),
    mk('plan',   '計畫',  '[plæn]',   '_lan',  'p','/pl/','b','/bl/','c','/kl/'),
    mk('plant',  '植物',  '[plænt]',  '_lant', 'p','/pl/','b','/bl/','f','/fl/'),
    mk('play',   '玩耍',  '[pleɪ]',   '_lay',  'p','/pl/','b','/bl/','c','/kl/'),
    mk('pluck',  '撥',    '[plʌk]',   '_luck', 'p','/pl/','b','/bl/','f','/fl/'),
    mk('price',  '價格',  '[praɪs]',  '_rice', 'p','/pr/','b','/br/','f','/fr/'),
    mk('pride',  '驕傲',  '[praɪd]',  '_ride', 'p','/pr/','b','/br/','g','/gr/'),
    mk('print',  '印刷',  '[prɪnt]',  '_rint', 'p','/pr/','g','/gr/','b','/br/'),
    mk('probe',  '探測',  '[proʊb]',  '_robe', 'p','/pr/','g','/gr/','b','/br/'),
    mk('proud',  '驕傲的','[praʊd]',  '_roud', 'p','/pr/','g','/gr/','c','/kr/'),
    mk('slam',   '猛擊',  '[slæm]',   '_lam',  's','/sl/','b','/bl/','f','/fl/'),
    mk('slap',   '拍打',  '[slæp]',   '_lap',  's','/sl/','c','/kl/','f','/fl/'),
    mk('slice',  '切片',  '[slaɪs]',  '_lice', 's','/sl/','b','/bl/','g','/gl/'),
    mk('slim',   '苗條',  '[slɪm]',   '_lim',  's','/sl/','b','/bl/','g','/gl/'),
    mk('spin',   '旋轉',  '[spɪn]',   '_pin',  's','/sp/','t','/tr/','b','/br/'),
    mk('spray',  '噴',    '[spreɪ]',  '_pray', 's','/spr/','b','/br/','g','/gr/'),
    mk('spread', '展開',  '[sprɛd]',  '_read', 's','/spr/','b','/br/','t','/tr/'),
    mk('street', '街道',  '[striːt]', '_treet','s','/str/','b','/br/','f','/fr/'),
    mk('strong', '強壯',  '[strɒŋ]',  '_trong','s','/str/','b','/br/','t','/tr/'),
    mk('string', '線',    '[strɪŋ]',  '_tring','s','/str/','b','/br/','c','/kr/'),

    // 子音叢集 sw/tr/tw/sc/sk/sn/sp/st × 30
    mk('swim',   '游泳',  '[swɪm]',   '_wim',  's','/sw/','t','/tr/','b','/br/'),
    mk('swing',  '盪',    '[swɪŋ]',   '_wing', 's','/sw/','b','/br/','t','/tr/'),
    mk('track',  '追蹤',  '[træk]',   '_rack', 't','/tr/','b','/br/','g','/gr/'),
    mk('trade',  '貿易',  '[treɪd]',  '_rade', 't','/tr/','b','/br/','g','/gr/'),
    mk('train',  '火車',  '[treɪn]',  '_rain', 't','/tr/','b','/br/','d','/dr/'),
    mk('trick',  '技巧',  '[trɪk]',   '_rick', 't','/tr/','b','/br/','g','/gr/'),
    mk('trip',   '旅行',  '[trɪp]',   '_rip',  't','/tr/','d','/dr/','g','/gr/'),
    mk('truck',  '卡車',  '[trʌk]',   '_ruck', 't','/tr/','b','/br/','d','/dr/'),
    mk('twin',   '雙胞胎','[twɪn]',   '_win',  't','/tw/','s','/sw/','b','/br/'),
    mk('twist',  '扭轉',  '[twɪst]',  '_wist', 't','/tw/','s','/sw/','b','/br/'),
    mk('scale',  '鱗片',  '[skeɪl]',  '_cale', 's','/sk/','b','/br/','g','/gr/'),
    mk('scan',   '掃描',  '[skæn]',   '_can',  's','/sk/','b','/br/','p','/pl/'),
    mk('scare',  '嚇',    '[skɛr]',   '_care', 's','/sk/','b','/br/','t','/tr/'),
    mk('skull',  '頭骨',  '[skʌl]',   '_kull', 's','/sk/','b','/br/','f','/fl/'),
    mk('snake',  '蛇',    '[sneɪk]',  '_nake', 's','/sn/','b','/br/','t','/tr/'),
    mk('snap',   '折斷',  '[snæp]',   '_nap',  's','/sn/','b','/br/','c','/kr/'),
    mk('sneak',  '偷偷摸摸','[sniːk]','_neak', 's','/sn/','b','/br/','t','/tr/'),
    mk('space',  '太空',  '[speɪs]',  '_pace', 's','/sp/','b','/br/','t','/tr/'),
    mk('spark',  '火花',  '[spɑːk]',  '_park', 's','/sp/','b','/br/','d','/dr/'),
    mk('speak',  '說話',  '[spiːk]',  '_peak', 's','/sp/','b','/br/','t','/tr/'),
    mk('spend',  '花費',  '[spɛnd]',  '_pend', 's','/sp/','b','/br/','t','/tr/'),
    mk('split',  '分裂',  '[splɪt]',  '_plit', 's','/spl/','b','/bl/','f','/fl/'),
    mk('stack',  '堆疊',  '[stæk]',   '_tack', 's','/st/','b','/br/','t','/tr/'),
    mk('stamp',  '郵票',  '[stæmp]',  '_tamp', 's','/st/','b','/br/','c','/kr/'),
    mk('stand',  '站立',  '[stænd]',  '_tand', 's','/st/','b','/br/','g','/gr/'),
    mk('star',   '星星',  '[stɑːr]',  '_tar',  's','/st/','b','/br/','t','/tr/'),
    mk('start',  '開始',  '[stɑːrt]', '_tart', 's','/st/','b','/br/','c','/kr/'),
    mk('stay',   '停留',  '[steɪ]',   '_tay',  's','/st/','b','/br/','p','/pl/'),
    mk('step',   '步驟',  '[stɛp]',   '_tep',  's','/st/','b','/br/','t','/tr/'),
    mk('stone',  '石頭',  '[stoʊn]',  '_tone', 's','/st/','b','/br/','t','/tr/'),
  ].map(q => ({ ...q, level: 'high' }));

  // ══════════════════════════════════════════
  // 多益600分單字（80 題）
  // ══════════════════════════════════════════
  const toeic600 = [
    // /æ/ 職場常見
    mk('manage',  '管理',   '[ˈmænɪdʒ]', 'm_nage',  'a','/æ/','e','/ɛ/','u','/ʌ/'),
    mk('cancel',  '取消',   '[ˈkænsəl]', 'c_ncel',  'a','/æ/','e','/ɛ/','i','/ɪ/'),
    mk('pattern', '模式',   '[ˈpætərn]', 'p_ttern', 'a','/æ/','e','/ɛ/','u','/ʌ/'),
    mk('salary',  '薪水',   '[ˈsæləri]', 's_lary',  'a','/æ/','e','/ɛ/','o','/ɒ/'),
    mk('travel',  '旅行',   '[ˈtrævəl]', 'tr_vel',  'a','/æ/','e','/ɛ/','i','/ɪ/'),
    mk('factory', '工廠',   '[ˈfæktəri]','f_ctory', 'a','/æ/','e','/ɛ/','u','/ʌ/'),
    mk('package', '包裹',   '[ˈpækɪdʒ]', 'p_ckage', 'a','/æ/','e','/ɛ/','u','/ʌ/'),
    mk('balance', '餘額',   '[ˈbæləns]', 'b_lance', 'a','/æ/','e','/ɛ/','i','/ɪ/'),
    mk('damage',  '損害',   '[ˈdæmɪdʒ]', 'd_mage',  'a','/æ/','e','/ɛ/','u','/ʌ/'),
    mk('passage', '段落',   '[ˈpæsɪdʒ]', 'p_ssage', 'a','/æ/','e','/ɛ/','i','/ɪ/'),
    // /ɛ/ 職場常見
    mk('benefit', '福利',   '[ˈbɛnɪfɪt]','b_nefit', 'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('section', '部門',   '[ˈsɛkʃən]', 's_ction', 'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('rental',  '租賃',   '[ˈrɛntəl]', 'r_ntal',  'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('expense', '費用',   '[ɪkˈspɛns]','exp_nse', 'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('budget',  '預算',   '[ˈbʌdʒɪt]', 'b_dget',  'u','/ʌ/','e','/ɛ/','a','/æ/'),
    mk('vendor',  '供應商', '[ˈvɛndər]', 'v_ndor',  'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('tender',  '投標',   '[ˈtɛndər]', 't_nder',  'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('method',  '方法',   '[ˈmɛθəd]',  'm_thod',  'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('vessel',  '船隻',   '[ˈvɛsəl]',  'v_ssel',  'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('effort',  '努力',   '[ˈɛfərt]',  '_ffort',  'e','/ɛ/','a','/æ/','i','/ɪ/'),
    // /ɪ/ 職場常見
    mk('discuss', '討論',   '[dɪˈskʌs]', 'd_scuss', 'i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('submit',  '提交',   '[səbˈmɪt]', 'subm_t',  'i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('exhibit', '展覽',   '[ɪgˈzɪbɪt]','exh_bit', 'i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('district','地區',   '[ˈdɪstrɪkt]','d_strict','i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('digital', '數位的', '[ˈdɪdʒɪtəl]','d_gital', 'i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('limit',   '限制',   '[ˈlɪmɪt]',  'l_mit',   'i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('visit',   '拜訪',   '[ˈvɪzɪt]',  'v_sit',   'i','/ɪ/','e','/ɛ/','u','/ʌ/'),
    mk('finish',  '完成',   '[ˈfɪnɪʃ]',  'f_nish',  'i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('system',  '系統',   '[ˈsɪstəm]', 's_stem',  'i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('signal',  '信號',   '[ˈsɪgnəl]', 's_gnal',  'i','/ɪ/','e','/ɛ/','a','/æ/'),
    // /ɑːr/ 職場常見
    mk('charge',  '收費',   '[tʃɑːrdʒ]', 'ch_rge',  'ar','/ɑːr/','or','/ɔːr/','er','/ɜːr/'),
    mk('partner', '夥伴',   '[ˈpɑːrtnər]','p_rtner', 'ar','/ɑːr/','or','/ɔːr/','er','/ɜːr/'),
    mk('target',  '目標',   '[ˈtɑːrgɪt]','t_rget',  'ar','/ɑːr/','or','/ɔːr/','er','/ɜːr/'),
    mk('market',  '市場',   '[ˈmɑːrkɪt]','m_rket',  'ar','/ɑːr/','or','/ɔːr/','er','/ɜːr/'),
    mk('parking', '停車',   '[ˈpɑːrkɪŋ]','p_rking', 'ar','/ɑːr/','or','/ɔːr/','er','/ɜːr/'),
    // /ɔːr/ 職場常見
    mk('report',  '報告',   '[rɪˈpɔːrt]','rep_rt',  'or','/ɔːr/','ar','/ɑːr/','er','/ɜːr/'),
    mk('export',  '出口',   '[ˈɛkspɔːrt]','exp_rt', 'or','/ɔːr/','ar','/ɑːr/','er','/ɜːr/'),
    mk('import',  '進口',   '[ˈɪmpɔːrt]','imp_rt',  'or','/ɔːr/','ar','/ɑːr/','er','/ɜːr/'),
    mk('support', '支援',   '[səˈpɔːrt]','supp_rt', 'or','/ɔːr/','ar','/ɑːr/','er','/ɜːr/'),
    mk('shortage','短缺',   '[ˈʃɔːrtɪdʒ]','sh_rtage','or','/ɔːr/','ar','/ɑːr/','er','/ɜːr/'),
    // /ɜːr/ 職場常見
    mk('service', '服務',   '[ˈsɜːrvɪs]','s_rvice', 'er','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    mk('confirm', '確認',   '[kənˈfɜːrm]','conf_rm', 'ir','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    mk('purchase','購買',   '[ˈpɜːrtʃəs]','p_rchase','ur','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    mk('survey',  '調查',   '[ˈsɜːrveɪ]','s_rvey',  'ur','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    mk('urgent',  '緊急的', '[ˈɜːrdʒənt]','_rgent',  'ur','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    // /eɪ/ 職場常見
    mk('payment', '付款',   '[ˈpeɪmənt]','p_yment', 'ay','/eɪ/','ai','/eɪ/','ei','/iː/'),
    mk('contain', '包含',   '[kənˈteɪn]','cont_in', 'ai','/eɪ/','ee','/iː/','oo','/uː/'),
    mk('detail',  '細節',   '[ˈdiːteɪl]','det_il',  'ai','/eɪ/','ee','/iː/','oo','/uː/'),
    mk('maintain','維持',   '[meɪnˈteɪn]','m_intain','ai','/eɪ/','ee','/iː/','oo','/uː/'),
    mk('explain', '解釋',   '[ɪkˈspleɪn]','expl_in', 'ai','/eɪ/','ee','/iː/','oo','/uː/'),
    // /aʊ/ 職場常見
    mk('account', '帳戶',   '[əˈkaʊnt]', 'acc__nt', 'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('amount',  '金額',   '[əˈmaʊnt]', 'am__nt',  'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('announce','宣布',   '[əˈnaʊns]', 'ann__nce','ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('discount','折扣',   '[ˈdɪskaʊnt]','disc__nt','ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('allow',   '允許',   '[əˈlaʊ]',   'all_w',   'ow','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    // /ʌ/ 職場常見
    mk('company', '公司',   '[ˈkʌmpəni]','c_mpany', 'o','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('trouble', '麻煩',   '[ˈtrʌbəl]', 'tr_uble', 'ou','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('outcome', '結果',   '[ˈaʊtkʌm]', 'outc_me', 'o','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('budget',  '預算',   '[ˈbʌdʒɪt]', 'b_dget',  'u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('function','功能',   '[ˈfʌŋkʃən]','f_nction','u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('customer','顧客',   '[ˈkʌstəmər]','c_stomer','u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('discuss', '討論',   '[dɪˈskʌs]', 'disc_ss', 'u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('result',  '結果',   '[rɪˈzʌlt]', 'res_lt',  'u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('conduct', '執行',   '[ˈkɒndʌkt]','cond_ct', 'u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('product', '產品',   '[ˈprɒdʌkt]','prod_ct', 'u','/ʌ/','a','/æ/','e','/ɛ/'),
    // 混合
    mk('proposal','提案',   '[prəˈpoʊzəl]','prop_sal','o','/oʊ/','a','/æ/','e','/ɛ/'),
    mk('contract','合約',   '[ˈkɒntrækt]','contr_ct','a','/æ/','e','/ɛ/','o','/ɒ/'),
    mk('meeting', '會議',   '[ˈmiːtɪŋ]', 'm__ting', 'ee','/iː/','ea','/ɛ/','ai','/eɪ/'),
    mk('process', '流程',   '[ˈprɒsɛs]', 'pr_cess', 'o','/ɒ/','a','/æ/','u','/ʌ/'),
    mk('receive', '收到',   '[rɪˈsiːv]', 'rec__ve', 'ei','/iː/','ai','/eɪ/','oi','/ɔɪ/'),
    mk('provide', '提供',   '[prəˈvaɪd]','prov_de', 'i','/aɪ/','e','/ɛ/','a','/æ/'),
    mk('require', '需要',   '[rɪˈkwaɪər]','requ_re','i','/aɪ/','e','/ɛ/','a','/æ/'),
    mk('promote', '推廣',   '[prəˈmoʊt]','prom_te', 'o','/oʊ/','a','/æ/','e','/ɛ/'),
    mk('involve', '涉及',   '[ɪnˈvɒlv]', 'inv_lve', 'o','/ɒ/','a','/æ/','u','/ʌ/'),
    mk('reduce',  '減少',   '[rɪˈduːs]', 'red_ce',  'u','/uː/','o','/oʊ/','a','/æ/'),
  ].map(q => ({ ...q, level: 'toeic600' }));

  // ══════════════════════════════════════════
  // 多益999分單字（80 題）
  // ══════════════════════════════════════════
  const toeic999 = [
    // /æ/ 高難度
    mk('abstract',  '抽象的', '[ˈæbstrækt]', '_bstract',  'a','/æ/','e','/ɛ/','u','/ʌ/'),
    mk('catalyst',  '催化劑', '[ˈkætəlɪst]', 'c_talyst',  'a','/æ/','e','/ɛ/','i','/ɪ/'),
    mk('paradigm',  '典範',   '[ˈpærədaɪm]', 'p_radigm',  'a','/æ/','e','/ɛ/','i','/ɪ/'),
    mk('transaction','交易',  '[trænˈzækʃən]','tr_nsaction','a','/æ/','e','/ɛ/','o','/ɒ/'),
    mk('collapse',  '崩潰',   '[kəˈlæps]',   'coll_pse',  'a','/æ/','e','/ɛ/','i','/ɪ/'),
    // /ɛ/ 高難度
    mk('revenue',   '收益',   '[ˈrɛvɪnjuː]', 'r_venue',   'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('delegate',  '代表',   '[ˈdɛlɪgeɪt]', 'd_legate',  'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('precedent', '先例',   '[ˈprɛsɪdənt]','pr_cedent', 'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('prevalent', '普遍的', '[ˈprɛvələnt]', 'pr_valent', 'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('negligent', '疏忽的', '[ˈnɛglɪdʒənt]','n_gligent','e','/ɛ/','a','/æ/','i','/ɪ/'),
    // /ɪ/ 高難度
    mk('implicit',  '隱含的', '[ɪmˈplɪsɪt]', 'impl_cit',  'i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('initiative','主動性', '[ɪˈnɪʃɪətɪv]','_nitiative','i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('innovative','創新的', '[ˈɪnəveɪtɪv]','_nnovative','i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('integrity', '誠信',   '[ɪnˈtɛgrɪti]','_ntegrity', 'i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('implement', '實施',   '[ˈɪmplɪmɛnt]','_mplement', 'i','/ɪ/','e','/ɛ/','a','/æ/'),
    // /ɑːr/ 高難度
    mk('arbitrage', '套利',   '[ˈɑːrbɪtrɑːʒ]','_rbitrage','ar','/ɑːr/','or','/ɔːr/','er','/ɜːr/'),
    mk('diversify', '多元化', '[daɪˈvɜːrsɪfaɪ]','div_rsify','ir','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    mk('marginal',  '邊際的', '[ˈmɑːrdʒɪnəl]','m_rginal', 'ar','/ɑːr/','or','/ɔːr/','er','/ɜːr/'),
    mk('aftermath', '後果',   '[ˈɑːftərmæθ]','_ftermath','ar','/ɑːr/','or','/ɔːr/','er','/ɜːr/'),
    mk('arbitrary', '任意的', '[ˈɑːrbɪtrɛri]','_rbitrary','ar','/ɑːr/','or','/ɔːr/','er','/ɜːr/'),
    // /ɔːr/ 高難度
    mk('portfolio', '投資組合','[pɔːrtˈfoʊlioʊ]','p_rtfolio','or','/ɔːr/','ar','/ɑːr/','er','/ɜːr/'),
    mk('workforce', '勞動力', '[ˈwɜːrkfɔːrs]','w_rkforce','or','/ɔːr/','ar','/ɑːr/','er','/ɜːr/'),
    mk('outperform','表現優於','[ˌaʊtpərˈfɔːrm]','outperf_rm','or','/ɔːr/','ar','/ɑːr/','er','/ɜːr/'),
    mk('shortfall', '不足額', '[ˈʃɔːrtfɔːl]','sh_rtfall','or','/ɔːr/','ar','/ɑːr/','er','/ɜːr/'),
    mk('enforce',   '執行',   '[ɪnˈfɔːrs]',  'enf_rce',  'or','/ɔːr/','ar','/ɑːr/','er','/ɜːr/'),
    // /ɜːr/ 高難度
    mk('expertise', '專業知識','[ˌɛkspɜːrˈtiːz]','exp_rtise','er','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    mk('turbulence','動盪',   '[ˈtɜːrbjʊləns]','t_rbulence','ur','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    mk('assertion', '斷言',   '[əˈsɜːrʃən]', 'ass_rtion','er','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    mk('determine', '確定',   '[dɪˈtɜːrmɪn]','det_rmine','er','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    mk('personnel', '人事',   '[ˌpɜːrsəˈnɛl]','p_rsonnel','er','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    // /eɪ/ 高難度
    mk('appraisal', '評估',   '[əˈpreɪzəl]', 'appr_isal','ai','/eɪ/','ee','/iː/','oi','/ɔɪ/'),
    mk('negotiate', '談判',   '[nɪˈgoʊʃieɪt]','neg_tiate','a','/eɪ/','e','/iː/','o','/oʊ/'),
    mk('stakeholder','利害關係人','[ˈsteɪkhoʊldər]','st_keholder','a','/eɪ/','e','/iː/','o','/oʊ/'),
    mk('sustain',   '維持',   '[səˈsteɪn]',  'sust_in',   'ai','/eɪ/','ee','/iː/','oi','/ɔɪ/'),
    mk('complaint', '投訴',   '[kəmˈpleɪnt]','compl_int', 'ai','/eɪ/','ee','/iː/','oi','/ɔɪ/'),
    // /aɪ/ 高難度
    mk('liability', '責任',   '[ˌlaɪəˈbɪlɪti]','li_bility','i','/aɪ/','e','/ɛ/','a','/æ/'),
    mk('viable',    '可行的', '[ˈvaɪəbəl]',  'v__ble',    'ia','/aɪ/','ee','/iː/','ai','/eɪ/'),
    mk('compliance','合規',   '[kəmˈplaɪəns]','compl__nce','i','/aɪ/','e','/ɛ/','a','/æ/'),
    mk('supplier',  '供應商', '[səˈplaɪər]', 'suppl__r',  'ie','/aɪ/','ee','/iː/','ai','/eɪ/'),
    mk('identify',  '識別',   '[aɪˈdɛntɪfaɪ]','_dentify', 'i','/aɪ/','e','/ɛ/','a','/æ/'),
    // /oʊ/ 高難度
    mk('proposal',  '提案',   '[prəˈpoʊzəl]','prop_sal',  'o','/oʊ/','a','/æ/','u','/ʌ/'),
    mk('protocol',  '協議',   '[ˈproʊtəkɒl]','pr_tocol',  'o','/oʊ/','a','/æ/','u','/ʌ/'),
    mk('component', '組成',   '[kəmˈpoʊnənt]','comp_nent', 'o','/oʊ/','a','/æ/','e','/ɛ/'),
    mk('overhead',  '間接費用','[ˈoʊvərˌhɛd]','_verhead',  'o','/oʊ/','a','/æ/','e','/ɛ/'),
    mk('postpone',  '延後',   '[poʊstˈpoʊn]','p_stpone',  'o','/oʊ/','a','/æ/','e','/ɛ/'),
    // /ʌ/ 高難度
    mk('fundamental','基本的','[ˌfʌndəˈmɛntəl]','f_ndamental','u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('dysfunction','功能失調','[dɪsˈfʌŋkʃən]','dysf_nction','u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('disruption','中斷',   '[dɪsˈrʌpʃən]','disr_ption', 'u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('redundancy','冗員',   '[rɪˈdʌndənsi]','red_ndancy', 'u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('assumption','假設',   '[əˈsʌmpʃən]', 'ass_mption','u','/ʌ/','a','/æ/','e','/ɛ/'),
    // 混合高難度
    mk('acquisition','收購',  '[ˌækwɪˈzɪʃən]','_cquisition','a','/æ/','e','/ɛ/','i','/ɪ/'),
    mk('consecutive','連續的','[kənˈsɛkjʊtɪv]','cons_cutive','e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('entrepreneur','創業家','[ˌɒntrəprəˈnɜːr]','entrepren_ur','ur','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    mk('infrastructure','基礎建設','[ˈɪnfrəstrʌktʃər]','infrastr_cture','u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('sustainability','可持續性','[səˌsteɪnəˈbɪlɪti]','sust_inability','ai','/eɪ/','ee','/iː/','oi','/ɔɪ/'),
    mk('depreciation','折舊',  '[dɪˌpriːʃɪˈeɪʃən]','depr_ciation','ia','/eɪ/','ee','/iː/','oi','/ɔɪ/'),
    mk('restructure','重組',   '[riːˈstrʌktʃər]','restr_cture','u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('confidential','機密的','[ˌkɒnfɪˈdɛnʃəl]','conf_dential','e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('prerequisite','先決條件','[priːˈrɛkwɪzɪt]','prerequ_site','i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('collaborate','合作',   '[kəˈlæbəreɪt]','coll_borate','a','/æ/','e','/ɛ/','o','/ɒ/'),
    mk('benchmark',  '基準',   '[ˈbɛntʃmɑːrk]','b_nchmark', 'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('constraint', '限制',   '[kənˈstreɪnt]','constr_int', 'ai','/eɪ/','ee','/iː/','oi','/ɔɪ/'),
    mk('mitigation', '緩解',   '[ˌmɪtɪˈgeɪʃən]','mit_gation','a','/eɪ/','e','/iː/','o','/oʊ/'),
    mk('volatility', '波動性', '[ˌvɒləˈtɪlɪti]','vol_tility','a','/æ/','e','/ɛ/','i','/ɪ/'),
    mk('discrepancy','差異',   '[dɪsˈkrɛpənsi]','discr_pancy','e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('contingency','應急計畫','[kənˈtɪndʒənsi]','cont_ngency','i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('expedite',   '加速',   '[ˈɛkspɪdaɪt]','exp_dite',   'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('incentive',  '激勵',   '[ɪnˈsɛntɪv]', 'inc_ntive',  'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('compliance', '合規',   '[kəmˈplaɪəns]','compl_ance', 'i','/aɪ/','e','/ɛ/','a','/æ/'),
    mk('allocation', '分配',   '[ˌæləˈkeɪʃən]','_llocation', 'a','/æ/','e','/ɛ/','i','/ɪ/'),
    mk('streamline', '精簡化', '[ˈstriːmlaɪn]','str__mline', 'ea','/iː/','ai','/eɪ/','oi','/ɔɪ/'),
    mk('sustainable','可持續的','[səˈsteɪnəbəl]','sust_inable','ai','/eɪ/','ee','/iː/','oi','/ɔɪ/'),
  ].map(q => ({ ...q, level: 'toeic999' }));

  // Fisher-Yates shuffle
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function getQuestions(level) {
    const bank = { elementary, middle, high, toeic600, toeic999 }[level] || elementary;
    const customQs = CustomWords.buildQuestions();
    // 所有翻譯詞（用來隨機選干擾選項）
    const allTL = bank.map(q => q.translation);
    const shuffledBank = shuffle([...bank]).map(q => {
      const others = shuffle(allTL.filter(t => t !== q.translation));
      const n = level === 'elementary' ? 3 : 2;
      return { ...q, distractors: others.slice(0, n).map(t => ({ letter: t })) };
    });
    return shuffle([...shuffledBank, ...customQs]);
  }

  return { getQuestions };
})();
