package io.github.imgpattern

import android.graphics.Bitmap
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts.CreateDocument
import androidx.compose.foundation.*
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.*
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.unit.*
import kotlinx.coroutines.*
import kotlin.math.*

@Composable fun Editor(s:Studio,g:Grid){
    var settings by remember{mutableStateOf(false)}
    var zoom by remember{mutableIntStateOf(1)}
    var paint by remember{mutableStateOf(false)}
    val counts=remember(g){g.counts()}
    fun write(uri:Uri?,pdf:Boolean){
        val (snapshot,title,view)=s.export?:return
        s.export=null
        if(uri==null)return
        s.runTask{
            withContext(Dispatchers.IO){
                requireNotNull(s.library.context.contentResolver.openOutputStream(uri)).use{out->
                    if(pdf)exportPdf(out,snapshot,title)
                    else {
                        val bmp=render(snapshot,view,limit=3200)
                        check(bmp.compress(Bitmap.CompressFormat.PNG,100,out))
                        bmp.recycle()
                    }
                }
            }
            s.notify("Export complete")
        }
    }
    val pdf=rememberLauncherForActivityResult(CreateDocument("application/pdf")){write(it,true)}
    val png=rememberLauncherForActivityResult(CreateDocument("image/png")){write(it,false)}
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()),verticalArrangement=Arrangement.spacedBy(8.dp)){
        Text("${g.width} × ${g.height}   ·   ${counts.sum()} cells   ·   ${g.brand}")
        Choices(listOf("Finished","Chart","Symbols"),s.mode){s.mode=it}
        val focus=if(paint)-1 else s.brush
        val mode=s.mode
        val img by produceState<ImageBitmap?>(null,g,mode,focus){
            value=withContext(Dispatchers.Default){render(g,mode,focus).asImageBitmap()}
        }
        BoxWithConstraints(Modifier.fillMaxWidth().height(300.dp).clip(rounded).background(soft),contentAlignment=Alignment.Center){
            val unit=minOf(maxWidth/g.width,maxHeight/g.height)*zoom
            Box(Modifier.horizontalScroll(rememberScrollState()).verticalScroll(rememberScrollState())){
                img?.let{bitmap->
                    Image(bitmap,s.title,Modifier.size(unit*g.width,unit*g.height).pointerInput(g,paint,s.brush){
                        detectTapGestures{pos->
                            val x=(pos.x*g.width/size.width).toInt().coerceIn(0,g.width-1)
                            val y=(pos.y*g.height/size.height).toInt().coerceIn(0,g.height-1)
                            val i=y*g.width+x
                            if(paint)s.setCell(i,s.brush) else s.brush=g.cells[i]
                        }
                    },filterQuality=FilterQuality.None)
                }
            }
        }
        Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.SpaceBetween,verticalAlignment=Alignment.CenterVertically){
            TextButton(onClick={zoom=if(zoom==8)1 else zoom*2}){Text("Zoom ×$zoom")}
            TextButton(onClick={paint=!paint}){Text(if(paint)"Done painting" else "Paint")}
            TextButton(onClick={s.undoCell()},enabled=s.edits>0){Text("Undo")}
            if(s.photo!=null)TextButton(onClick={settings=true}){Text("Adjust")}
        }
        LazyRow(horizontalArrangement=Arrangement.spacedBy(6.dp)){
            item{OutlinedButton(onClick={s.brush=-1}){Text(if(paint)"Erase" else "All")}}
            itemsIndexed(g.colors){i,c->
                Box(Modifier.size(45.dp).border(if(s.brush==i)3.dp else 1.dp,if(s.brush==i)rust else soft,rounded)
                    .padding(4.dp).background(Color(c.color),rounded).clickable{s.brush=i},contentAlignment=Alignment.Center){
                    Text(symbols[i].toString(),color=if(Color(c.color).luminance()>.35f)Color.Black else Color.White)
                }
            }
        }
        Text(if(s.brush<0)if(paint)"Tap a cell to erase it" else "Tap a shade to highlight its cells"
            else g.colors[s.brush].let{"${it.code} · ${it.name} · ${counts[s.brush]} cells"},fontSize=14.sp)
        Text("%.1f × %.1f cm at %d cells/in".format(g.width*2.54/g.density,g.height*2.54/g.density,g.density))
        Row(horizontalArrangement=Arrangement.spacedBy(12.dp)){
            OutlinedButton(onClick={s.export=Triple(g,s.title,mode);png.launch("ImgPattern.png")},modifier=Modifier.weight(1f)){Text("Save PNG")}
            Button(onClick={s.export=Triple(g,s.title,mode);pdf.launch("ImgPattern.pdf")},modifier=Modifier.weight(1f)){Text("Export PDF")}
        }
        Text("PNG uses the current view. PDF includes symbols and a color key. Colors and dimensions are approximate.",fontSize=13.sp)
        SliderRow("Cells per inch",g.density,1,40){s.grid=g.copy(density=it);s.dirty=true}
        Spacer(Modifier.height(10.dp))
    }
    if(settings){
        var o by remember{mutableStateOf(s.options)}
        AlertDialog(onDismissRequest={settings=false},title={Text("Adjust photo")},text={
            Column(Modifier.verticalScroll(rememberScrollState())){
                Text("Applying these settings rebuilds the grid and resets paint edits.")
                Choices(crafts,o.craft){o=o.copy(craft=it,brand=defaultBrand[it])}
                Choices(brands,o.brand){o=o.copy(brand=it)}
                SliderRow("Width",o.width,16,200){o=o.copy(width=it)}
                if(o.brand!=7)SliderRow("Colors",o.limit,2,40){o=o.copy(limit=it)}
                SliderRow("Brightness",o.light,-80,80){o=o.copy(light=it)}
                SliderRow("Contrast",o.contrast,-80,80){o=o.copy(contrast=it)}
                SliderRow("Crop %",o.zoom,100,400){o=o.copy(zoom=it)}
                if(o.zoom>100||o.square){
                    SliderRow("Horizontal",o.x,0,100){o=o.copy(x=it)}
                    SliderRow("Vertical",o.y,0,100){o=o.copy(y=it)}
                }
                Row(verticalAlignment=Alignment.CenterVertically){Checkbox(o.square,{o=o.copy(square=it)});Text("Square crop")}
                Row(verticalAlignment=Alignment.CenterVertically){Checkbox(o.clean,{o=o.copy(clean=it)});Text("Clean isolated cells")}
            }
        },confirmButton={TextButton(onClick={
            val photo=s.photo!!
            settings=false;paint=false;zoom=1
            s.convertPhoto(o){photo}
        }){Text("Apply")}},dismissButton={TextButton(onClick={settings=false}){Text("Cancel")}})
    }
}
@Composable fun SliderRow(label:String,value:Int,min:Int,max:Int,change:(Int)->Unit){
    Text("$label   $value")
    Slider(value.toFloat(),onValueChange={change(it.roundToInt())},valueRange=min.toFloat()..max.toFloat())
}
