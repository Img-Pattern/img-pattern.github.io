package io.github.imgpattern

import android.app.Application
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.os.Bundle
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.*
import androidx.activity.result.contract.ActivityResultContracts.*
import androidx.activity.viewModels
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.*
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.*
import androidx.compose.ui.unit.*
import androidx.lifecycle.*
import kotlinx.coroutines.*

val forest=Color(0xFF203C33)
val rust=Color(0xFFB54225)
val cream=Color(0xFFFFFAF3)
val soft=Color(0xFFF4EDE3)
val rounded=RoundedCornerShape(18.dp)
val samples=listOf(R.drawable.sample0,R.drawable.sample1,R.drawable.sample2,R.drawable.sample3,R.drawable.sample4,R.drawable.sample5,R.drawable.sample6,R.drawable.sample7,R.drawable.sample8,R.drawable.sample9,R.drawable.sample10,R.drawable.sample11)

class Studio(app:Application):AndroidViewModel(app){
    val library=Library(app)
    var tab by mutableIntStateOf(0)
    var grid by mutableStateOf<Grid?>(null)
    var title by mutableStateOf("")
    var photo by mutableStateOf<Bitmap?>(null)
    var options by mutableStateOf(Options())
    var craft by mutableIntStateOf(0)
    var busy by mutableStateOf(false)
    var mode by mutableIntStateOf(0)
    var brush by mutableIntStateOf(-1)
    var edits by mutableIntStateOf(0)
    var dirty by mutableStateOf(false)
    var export:Triple<Grid,String,Int>?=null
    private val undo=ArrayDeque<Pair<Int,Int>>()
    fun notify(s:String)=Toast.makeText(getApplication(),s,Toast.LENGTH_SHORT).show()
    fun runTask(job:suspend ()->Unit){
        if(busy)return
        viewModelScope.launch {
            busy=true
            try{job()}catch(e:Exception){notify(e.message?:"Operation failed")}
            finally{busy=false}
        }
    }
    fun open(name:String,g:Grid,bmp:Bitmap?=null){
        title=name;grid=g;photo=bmp;mode=if(bmp==null)2 else 0;brush=-1
        undo.clear();edits=0;dirty=bmp!=null
    }
    fun convertPhoto(o:Options,load:()->Bitmap)=runTask{
        val (bmp,g)=withContext(Dispatchers.Default){
            val image=load()
            image to library.process(image,o)
        }
        options=o
        open(crafts[o.craft],g,bmp)
    }
    fun setCell(i:Int,value:Int,record:Boolean=true){
        val g=grid?:return
        if(i !in g.cells.indices||value==g.cells[i])return
        if(record)undo.addLast(i to g.cells[i])
        edits=undo.size
        grid=g.copy(cells=g.cells.copyOf().apply{this[i]=value})
        dirty=true
    }
    fun undoCell(){undo.removeLastOrNull()?.let{setCell(it.first,it.second,false)}}
}

class MainActivity:ComponentActivity(){
    private val studio by viewModels<Studio>()
    override fun onCreate(state:Bundle?){
        super.onCreate(state)
        setContent {
            MaterialTheme(colorScheme=lightColorScheme(primary=rust,secondary=forest,surface=cream,background=cream,
                onBackground=forest,onSurface=forest,secondaryContainer=Color(0xFFFADCCD),onSecondaryContainer=forest)){
                App(studio)
            }
        }
    }
}

@Composable fun Heading(text:String,size:Int=24){
    Text(text,fontFamily=FontFamily.Serif,fontWeight=FontWeight.Bold,fontSize=size.sp,lineHeight=(size+5).sp,color=forest)
}
@Composable fun Choices(values:List<String>,chosen:Int,select:(Int)->Unit){
    LazyRow(horizontalArrangement=Arrangement.spacedBy(8.dp)){
        itemsIndexed(values){i,v->FilterChip(selected=chosen==i,onClick={select(i)},label={Text(v)})}
    }
}
@Composable fun App(s:Studio){
    val tabs=listOf("Make","Patterns","Letters","Guides","Saved")
    val icons=listOf(Icons.Default.Home,Icons.Default.Star,Icons.Default.Edit,Icons.Default.Info,Icons.Default.Favorite)
    var confirm by remember {mutableStateOf(false)}
    val exit={
        if(s.dirty)confirm=true else {s.grid=null;s.photo=null}
    }
    BackHandler(s.grid!=null||s.tab!=0||s.busy){
        if(!s.busy)if(s.grid!=null)exit() else s.tab=0
    }
    Scaffold(bottomBar={
        if(s.grid==null)NavigationBar(containerColor=cream){
            tabs.forEachIndexed {i,name->
                NavigationBarItem(selected=s.tab==i,onClick={s.tab=i},icon={Icon(icons[i],null)},label={Text(name,fontSize=11.sp,maxLines=1)})
            }
        }
    }){pad->
        Box(Modifier.fillMaxSize().padding(pad)){
            Column(Modifier.fillMaxSize().padding(horizontal=18.dp)){
                Row(Modifier.fillMaxWidth().height(58.dp),verticalAlignment=Alignment.CenterVertically){
                    if(s.grid==null)Image(painterResource(R.drawable.heart),null,Modifier.size(38.dp))
                    else IconButton(onClick={exit()}){Icon(Icons.Default.Close,"Close editor")}
                    Heading(if(s.grid==null)"Img Pattern" else "Pattern editor",23)
                    Spacer(Modifier.weight(1f))
                    if(s.grid!=null)TextButton(onClick={
                        val g=s.grid!!
                        s.runTask {withContext(Dispatchers.IO){s.library.save(g,s.title)};s.dirty=false;s.notify("Saved a copy on this device")}
                    }){Text("Save")}
                }
                val g=s.grid
                if(g!=null)Editor(s,g) else when(s.tab){
                    0->Make(s)
                    1->Collection(s)
                    2->Letters(s)
                    3->Guides(s)
                    4->Saved(s)
                }
            }
            if(s.busy)Box(Modifier.fillMaxSize().background(cream.copy(alpha=.7f)).clickable{},contentAlignment=Alignment.Center){CircularProgressIndicator()}
        }
    }
    if(confirm)AlertDialog(onDismissRequest={confirm=false},title={Text("Close without saving?")},
        text={Text("Unsaved changes will be lost.")},confirmButton={TextButton(onClick={confirm=false;s.grid=null;s.photo=null}){Text("Discard")}},
        dismissButton={TextButton(onClick={confirm=false}){Text("Keep editing")}})
}

@Composable fun Make(s:Studio){
    val lib=s.library
    val picker=rememberLauncherForActivityResult(PickVisualMedia()){uri->
        if(uri!=null)s.convertPhoto(Options(s.craft)){lib.photo(uri)}
    }
    LazyColumn(verticalArrangement=Arrangement.spacedBy(12.dp),contentPadding=PaddingValues(bottom=24.dp)){
        item{Heading("Turn photos into\ncraft patterns",34)}
        item{Image(painterResource(R.drawable.hoop),"A kitten stitched in a hoop",Modifier.fillMaxWidth().heightIn(max=232.dp).clip(rounded),contentScale=ContentScale.Fit)}
        item{Button(onClick={picker.launch(androidx.activity.result.PickVisualMediaRequest(PickVisualMedia.ImageOnly))},
            modifier=Modifier.fillMaxWidth().height(54.dp)){Icon(Icons.Default.Add,null);Text(" Choose photo  ·  "+crafts[s.craft])}}
        item{Text("Works offline  •  Your photos stay on this device",fontSize=13.sp)}
        item{Heading("Choose your craft",21)}
        item{Choices(crafts,s.craft){s.craft=it}}
        item{Heading("Try an example",21)}
        item{LazyRow(horizontalArrangement=Arrangement.spacedBy(10.dp)){
            items((listOf(11,10,s.craft)+crafts.indices).distinct()){id->
                Image(painterResource(samples[id]),"Example "+id,Modifier.size(105.dp).clip(rounded).clickable{
                    s.convertPhoto(Options(s.craft)){BitmapFactory.decodeResource(lib.context.resources,samples[id])}
                },contentScale=ContentScale.Crop)
            }
        }}
    }
}

@Composable fun Preview(g:Grid){
    val image=remember(g){render(g,0,limit=380).asImageBitmap()}
    Image(image,null,Modifier.fillMaxWidth().height(136.dp).clip(rounded).background(cream))
}
@Composable fun Collection(s:Studio){
    val motifs=s.library.motifs
    LazyColumn(verticalArrangement=Arrangement.spacedBy(12.dp)){
        item{Heading("Free cross stitch patterns")}
        items(motifs.chunked(2)){pair->
            Row(horizontalArrangement=Arrangement.spacedBy(12.dp)){
                pair.forEach{ (name,g)->
                    Column(Modifier.weight(1f).clip(rounded).background(soft).clickable{s.open(name,g)}.padding(10.dp)){
                        Preview(g)
                        Text(name,fontWeight=FontWeight.Bold)
                        Text("${g.width} × ${g.height} · ${g.colors.size} colors",fontSize=12.sp)
                    }
                }
            }
        }
    }
}
@Composable fun Letters(s:Studio){
    var words by androidx.compose.runtime.saveable.rememberSaveable {mutableStateOf("Home sweet\nhome ♥")}
    var scale by remember{mutableIntStateOf(1)}
    var gap by remember{mutableIntStateOf(1)}
    var border by remember{mutableStateOf(true)}
    var left by remember{mutableStateOf(false)}
    var shade by remember{mutableStateOf(s.library.palettes[0].first{it.code=="321"})}
    var query by remember{mutableStateOf("")}
    val result=remember(words,scale,gap,border,left,shade){runCatching{lettering(words,s.library.letters,shade,scale,gap,border,left)}}
    Column(Modifier.verticalScroll(rememberScrollState()),verticalArrangement=Arrangement.spacedBy(8.dp)){
        Heading("Cross stitch letters")
        OutlinedTextField(words,{if(it.length<=240)words=it},label={Text("Your text · A–Z, А–Я, 0–9, ♥")},modifier=Modifier.fillMaxWidth())
        result.getOrNull()?.let{g->
            Preview(g)
            Button(onClick={s.open(words.lines().first().take(28),g);s.dirty=true},modifier=Modifier.fillMaxWidth()){Text("Edit chart  ·  ${g.width} × ${g.height}")}
        }?:Text(result.exceptionOrNull()?.message.orEmpty(),color=rust)
        Choices(listOf("7 stitches","14 stitches","21 stitches"),scale-1){scale=it+1}
        Choices(List(4){"Gap $it"},gap){gap=it}
        Row(verticalAlignment=Alignment.CenterVertically){
            Checkbox(border,{border=it});Text("Border");Checkbox(left,{left=it});Text("Align left")
        }
        Text("DMC ${shade.code} · ${shade.name}")
        OutlinedTextField(query,{query=it},label={Text("Find DMC code or color")},modifier=Modifier.fillMaxWidth())
        LazyRow(horizontalArrangement=Arrangement.spacedBy(8.dp)){
            items(s.library.palettes.first().filter{(it.code+it.name).contains(query,true)}){color->
                Column(Modifier.clickable{shade=color}.padding(bottom=16.dp)){
                    Box(Modifier.size(46.dp).background(Color(color.color),rounded))
                    Text(color.code,fontSize=12.sp)
                }
            }
        }
    }
}
@Composable fun Guides(s:Studio){
    var active by remember{mutableIntStateOf(-1)}
    val list=s.library.guides
    LazyColumn(verticalArrangement=Arrangement.spacedBy(12.dp)){
        item{Heading("Craft guides")}
        items(list.length()+1){i->
            val guide=list.optJSONObject(i)
            Column(Modifier.fillMaxWidth().clip(rounded).background(soft).clickable{active=if(active==i)-1 else i}.padding(16.dp)){
                Text((if(active==i)"−  " else "+  ")+(guide?.getString("title")?:"Color sources & licenses"),fontWeight=FontWeight.Bold)
                if(active==i){
                    if(guide==null)Text(s.library.text("license.txt")+"\n"+s.library.text("colors.txt"))
                    else {
                        val steps=guide.getJSONArray("steps")
                        repeat(steps.length()){j->
                            val step=steps.getJSONArray(j)
                            Text(step.getString(0),Modifier.padding(top=16.dp),fontWeight=FontWeight.Bold,color=rust)
                            for(k in 1 until step.length())Text(step.getString(k),Modifier.padding(top=6.dp))
                        }
                    }
                }
            }
        }
    }
}
@Composable fun Saved(s:Studio){
    var files by remember{mutableStateOf(s.library.files())}
    var deleting by remember{mutableStateOf<java.io.File?>(null)}
    LazyColumn(verticalArrangement=Arrangement.spacedBy(12.dp)){
        item{Heading("My patterns")}
        if(files.isEmpty())item{Text("Open a photo or pattern and tap Save to keep a copy here.")}
        items(files,key={it.name}){file->
            val data=remember(file){runCatching{s.library.load(file)}.getOrNull()}
            Row(Modifier.fillMaxWidth().clip(rounded).background(soft).clickable{data?.let{s.open(it.first,it.second)}}.padding(12.dp),verticalAlignment=Alignment.CenterVertically){
                Column(Modifier.weight(1f)){
                    Heading(data?.first?:"Unreadable pattern",18)
                    data?.second?.let{Text("${it.width} × ${it.height} · ${it.brand}")}
                    Text(java.text.DateFormat.getDateTimeInstance().format(java.util.Date(file.lastModified())),fontSize=12.sp)
                }
                IconButton(onClick={deleting=file}){Icon(Icons.Default.Delete,"Delete")}
            }
        }
    }
    deleting?.let{file->AlertDialog(onDismissRequest={deleting=null},title={Text("Delete this saved pattern?")},
        confirmButton={TextButton(onClick={file.delete();files=s.library.files();deleting=null}){Text("Delete")}},
        dismissButton={TextButton(onClick={deleting=null}){Text("Cancel")}})}
}
