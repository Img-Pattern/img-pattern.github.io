package io.github.imgpattern

import android.content.Context
import android.graphics.*
import android.graphics.pdf.PdfDocument
import android.net.Uri
import org.json.*
import java.io.File
import java.io.OutputStream
import kotlin.math.*

class Library(val context:Context) {
    fun text(name:String)=context.assets.open(name).bufferedReader().use {it.readText()}
    val palettes=JSONArray(text("palette.json")).let {data->
        List(data.length()){ i->
            val rows=data.getJSONArray(i)
            List(rows.length()){j->
                val c=rows.getJSONArray(j)
                Shade(c.getString(0),c.getString(1),Color.parseColor(c.getString(2)))
            }
        }
    }+listOf(listOf(Shade("Open","White",Color.WHITE),Shade("Filled","Black",Color.BLACK)),emptyList())
    val letters=JSONObject(text("letters.json")).let {data->
        data.keys().asSequence().associate {key->
            val rows=data.getJSONArray(key)
            key.first() to List(rows.length()){rows.getInt(it)}
        }
    }
    val motifs=JSONArray(text("motifs.json")).let {data->
        List(data.length()){i->
            val m=data.getJSONObject(i)
            val cells=m.getJSONArray("cells")
            val ids=List(cells.length()){cells.getString(it)}
            val colors=ids.filter{it.isNotEmpty()}.distinct()
            m.getString("name") to Grid(m.getInt("w"),m.getInt("h"),IntArray(ids.size){colors.indexOf(ids[it])},
                colors.map{code->palettes.first().first{it.code==code}})
        }
    }
    val guides=JSONArray(text("guides.json"))
    private val folder=File(context.filesDir,"patterns").apply {mkdirs()}
    fun files()=folder.listFiles()?.filter{it.extension=="json"}?.sortedByDescending {it.lastModified()}.orEmpty()
    fun save(grid:Grid,name:String){
        val data=JSONObject().put("name",name).put("w",grid.width).put("h",grid.height)
            .put("craft",grid.craft).put("density",grid.density).put("brand",grid.brand)
            .put("cells",JSONArray(grid.cells.toList()))
            .put("colors",JSONArray(grid.colors.map{JSONArray(listOf(it.code,it.name,it.color))}))
        val tmp=File.createTempFile("pattern",".tmp",folder)
        tmp.writeText(data.toString())
        check(tmp.renameTo(File(folder,tmp.nameWithoutExtension+".json")))
    }
    fun load(file:File):Pair<String,Grid>{
        val data=JSONObject(file.readText())
        val cells=data.getJSONArray("cells")
        val shades=data.getJSONArray("colors")
        val colors=List(shades.length()){i->val c=shades.getJSONArray(i);Shade(c.getString(0),c.getString(1),c.getInt(2))}
        return data.getString("name") to Grid(data.getInt("w"),data.getInt("h"),IntArray(cells.length()){cells.getInt(it)},colors,
            data.getInt("craft"),data.getInt("density"),data.getString("brand"))
    }
    fun photo(uri:Uri):Bitmap=ImageDecoder.decodeBitmap(ImageDecoder.createSource(context.contentResolver,uri)){decoder,info,_->
        decoder.allocator=ImageDecoder.ALLOCATOR_SOFTWARE
        val size=info.size
        val ratio=1600.0/max(size.width,size.height)
        if(ratio<1)decoder.setTargetSize(max(1,(ratio*size.width).toInt()),max(1,(ratio*size.height).toInt()))
    }
    fun process(photo:Bitmap,opt:Options):Grid{
        val w=opt.width
        val aspect=if(opt.square)1.0 else max(w/300.0,photo.width.toDouble()/photo.height)
        val h=(w/aspect).roundToInt().coerceIn(1,300)
        val sw=(min(photo.width.toDouble(),photo.height*aspect)*100/opt.zoom).roundToInt().coerceIn(1,photo.width)
        val sh=(sw/aspect).roundToInt().coerceIn(1,photo.height)
        val x=(photo.width-sw)*opt.x/100
        val y=(photo.height-sh)*opt.y/100
        val small=Bitmap.createBitmap(w,h,Bitmap.Config.ARGB_8888)
        Canvas(small).apply {
            drawColor(Color.WHITE)
            drawBitmap(photo,Rect(x,y,x+sw,y+sh),Rect(0,0,w,h),Paint(Paint.FILTER_BITMAP_FLAG))
        }
        val rgb=IntArray(w*h)
        small.getPixels(rgb,0,w,0,0,w,h)
        small.recycle()
        return convert(rgb,opt,palettes[opt.brand])
    }
}

fun drawGrid(canvas:Canvas,g:Grid,cell:Float,mode:Int,focus:Int=-1,x0:Int=0,y0:Int=0,cols:Int=g.width,rows:Int=g.height){
    val p=Paint(Paint.ANTI_ALIAS_FLAG).apply {textSize=cell*.64f;textAlign=Paint.Align.CENTER;strokeCap=Paint.Cap.ROUND}
    val edge=cell*.5f
    for(y in 0 until rows)for(x in 0 until cols){
        val i=g.cells[(y+y0)*g.width+x+x0]
        val a=x*cell
        val b=y*cell
        if(i<0)continue
        val color=g.colors[i].color
        p.color=if(focus>=0&&focus!=i)0xffdedcd7.toInt() else color
        if(mode!=0||g.craft in listOf(7,8,9))canvas.drawRect(a,b,a+cell,b+cell,p)
        else when(g.craft){
            0,1,3,5->{
                val t=cell*.15f
                p.strokeWidth=cell*(if(g.craft==1).6f else .35f)
                val stitch=g.craft==3||g.craft==5
                if(g.craft!=1)canvas.drawLine(a+t,b+t,a+(if(stitch)edge else cell-t),b+cell-t,p)
                canvas.drawLine(a+cell-t,b+t,a+(if(stitch)edge else t),b+cell-t,p)
            }
            else->{
                canvas.drawCircle(a+edge,b+edge,cell*.48f,p)
                if(g.craft!=4){p.color=0xfff9f4eb.toInt();canvas.drawCircle(a+edge,b+edge,cell*.15f,p)}
            }
        }
        if(mode==2){
            p.color=if(Color.luminance(p.color)<.35)Color.WHITE else Color.BLACK
            canvas.drawText(symbols[i].toString(),a+edge,b+cell*.73f,p)
        }
    }
    if(mode!=0){
        fun line(n:Int){
            p.strokeWidth=if(n%10==0)cell*.075f else cell*.025f
            p.color=if(n%10==0)0x99000000.toInt() else 0x45404040
        }
        for(x in 0..cols){line(x+x0);canvas.drawLine(x*cell,0f,x*cell,rows*cell,p)}
        for(y in 0..rows){line(y+y0);canvas.drawLine(0f,y*cell,cols*cell,y*cell,p)}
    }
}
fun render(g:Grid,mode:Int,focus:Int=-1,limit:Int=1500):Bitmap{
    val size=(limit/max(g.width,g.height)).coerceIn(3,28)
    val bitmap=Bitmap.createBitmap(g.width*size,g.height*size,Bitmap.Config.ARGB_8888)
    Canvas(bitmap).apply {drawColor(0xfffffbf5.toInt());drawGrid(this,g,size.toFloat(),mode,focus)}
    return bitmap
}
fun exportPdf(out:OutputStream,g:Grid,title:String){
    val doc=PdfDocument()
    val paint=Paint(Paint.ANTI_ALIAS_FLAG).apply{textSize=12f}
    var pageNumber=0
    fun page(block:(Canvas)->Unit){
        val page=doc.startPage(PdfDocument.PageInfo.Builder(595,842,++pageNumber).create())
        try {
            val c=page.canvas
            c.drawText("Img Pattern   /   "+title.take(35)+"   /   "+pageNumber,30f,32f,paint)
            block(c)
        }finally{doc.finishPage(page)}
    }
    try{
        page {c->
            val counts=g.counts()
            c.drawText("${g.width} x ${g.height}   •   ${g.brand}   •   ${counts.sum()} cells   •   ${g.density} cells/in",30f,58f,paint)
            g.colors.forEachIndexed {i,s->
                val y=85f+i*18
                paint.color=s.color;c.drawRect(30f,y-12,46f,y,paint);paint.color=Color.BLACK
                c.drawText("${symbols[i]}     ${s.code}   ${s.name}    × ${counts[i]}",56f,y,paint)
            }
        }
        for(y in 0 until g.height step 50)for(x in 0 until g.width step 40){
            val w=min(40,g.width-x);val h=min(50,g.height-y)
            page{c->
                c.drawText("Columns ${x+1}–${x+w}    Rows ${y+1}–${y+h}",30f,60f,paint)
                c.translate(32f,85f)
                drawGrid(c,g,13f,2,-1,x,y,w,h)
            }
        }
        doc.writeTo(out)
    }finally{doc.close()}
}
