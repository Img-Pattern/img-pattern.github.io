package io.github.imgpattern

import kotlin.math.*

data class Shade(val code:String, val name:String, val color:Int)
data class Grid(val width:Int, val height:Int, val cells:IntArray, val colors:List<Shade>,
                val craft:Int = 0, val density:Int = 14, val brand:String="DMC") {
    init {
        require(width in 1..300 && height in 1..300 && cells.size==width*height)
        require(colors.size in 1..40 && cells.all { it in -1 until colors.size })
    }
    fun counts() = IntArray(colors.size).also { counts -> cells.forEach { if(it>=0) counts[it]++ } }
}
val crafts=listOf("Cross stitch","Needlepoint","Perler beads","Crochet","Diamond painting","Knitting","Mini beads","Filet crochet","Brick mosaic","Stencil")
val brands=listOf("DMC","Perler Midi","Hama Midi","Artkal S","DMC drills","Red Heart","LEGO","Black & white","Photo colors")
val defaultBrand=listOf(0,0,1,5,4,5,8,7,6,7)
val densities=listOf(14,12,5,4,10,5,10,4,3,10)
const val symbols="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+*#%"
data class Options(val craft:Int=0, val brand:Int=defaultBrand[craft],val width:Int=80,
    val limit:Int=16,val light:Int=0,val contrast:Int=0,val zoom:Int=100,val x:Int=50,val y:Int=50,
    val square:Boolean=false,val clean:Boolean=true)

private fun channel(c:Int,k:Int)=(c shr k) and 255
private fun distance(a:Int,b:Int):Int {
    val r=channel(a,16)-channel(b,16)
    val g=channel(a,8)-channel(b,8)
    val blue=channel(a,0)-channel(b,0)
    return r*r*3+g*g*5+blue*blue*2
}
private class Bucket(val pixels:List<Int>){
    private fun range(k:Int)=pixels.maxOf {channel(it,k)}-pixels.minOf {channel(it,k)}
    val axis=listOf(0,8,16).maxBy(::range)
    val score=range(axis)*sqrt(pixels.size.toDouble())
    fun average():Int {
        fun mean(k:Int)=pixels.sumOf {channel(it,k)}/pixels.size
        return (255 shl 24) or (mean(16) shl 16) or (mean(8) shl 8) or mean(0)
    }
}
fun convert(rgb:IntArray, opt:Options, catalogue:List<Shade>):Grid {
    val w=opt.width
    val h=rgb.size/w
    val pixels=rgb.map { c ->
        fun adjust(k:Int)=(((channel(c,k)-128)*(100+opt.contrast)/(100-opt.contrast))+128+opt.light).coerceIn(0,255)
        (255 shl 24) or (adjust(16) shl 16) or (adjust(8) shl 8) or adjust(0)
    }
    val palette=if(opt.brand==7) catalogue else {
        val groups=mutableListOf(Bucket(pixels))
        while(groups.size<opt.limit){
            val next=groups.maxBy { it.score }
            if(next.score==0.0) break
            val sorted=next.pixels.sortedBy {channel(it,next.axis)}
            groups.remove(next)
            val mid=sorted.size/2
            groups.add(Bucket(sorted.subList(0,mid)))
            groups.add(Bucket(sorted.subList(mid,sorted.size)))
        }
        groups.map { group ->
            val c=group.average()
            catalogue.minByOrNull {distance(it.color,c)} ?: Shade("#%06X".format(c and 0xffffff),"",c)
        }.distinctBy { it.color }
    }
    val raw=IntArray(rgb.size){ i->palette.indices.minBy {distance(pixels[i],palette[it].color)} }
    val cells=raw.copyOf()
    if(opt.clean) for(i in w until raw.size-w){
        if(i%w==0||i%w==w-1) continue
        val around=intArrayOf(raw[i-1],raw[i+1],raw[i-w],raw[i+w])
        if(raw[i] !in around) around.firstOrNull{c->around.count{it==c}>=2}?.let{cells[i]=it}
    }
    return Grid(w,h,cells,palette,opt.craft,densities[opt.craft],brands[opt.brand])
}

fun lettering(text:String,glyphs:Map<Char,List<Int>>,shade:Shade,scale:Int,gap:Int,border:Boolean,left:Boolean):Grid {
    val rows=text.uppercase().lines()
    require(text.isNotBlank()){"Enter a name or date"}
    val w=rows.maxOf {it.length*(5*scale+gap)-gap}+6
    val h=rows.size*(7*scale+2)+4
    require(w<=300&&h<=200){"Use shorter lines or smaller letters"}
    val cells=IntArray(w*h){i->if(border&&(i<w||i>=w*(h-1)||i%w==0||i%w==w-1))0 else -1}
    rows.forEachIndexed { j,line ->
        val offset=if(left)3 else (w-line.length*(5*scale+gap)+gap)/2
        line.forEachIndexed {i,c ->
            val glyph=requireNotNull(glyphs[c]){"Unsupported character: $c"}
            glyph.forEachIndexed {y,bits ->
                for(x in 0..4) if(bits and (16 shr x)!=0)
                    repeat(scale){dy->repeat(scale){dx->
                        cells[(3+j*(7*scale+2)+y*scale+dy)*w+offset+i*(5*scale+gap)+x*scale+dx]=0
                    }}
            }
        }
    }
    return Grid(w,h,cells,listOf(shade))
}
