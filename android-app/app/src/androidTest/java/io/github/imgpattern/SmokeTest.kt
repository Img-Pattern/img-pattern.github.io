package io.github.imgpattern

import android.app.Instrumentation
import android.app.Activity
import android.content.Intent
import android.graphics.BitmapFactory
import android.graphics.pdf.PdfRenderer
import android.os.Bundle
import android.os.ParcelFileDescriptor
import java.io.File

/** Run on an emulator with am instrument -w io.github.imgpattern.test/io.github.imgpattern.SmokeTest */
class SmokeTest: Instrumentation(){
    override fun onCreate(arguments:Bundle?){
        super.onCreate(arguments)
        start()
    }
    override fun onStart(){
        val result=Bundle()
        try {
            val lib=Library(targetContext)
            val activity=startActivitySync(Intent(targetContext,MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            waitForIdleSync()
            check(lib.motifs.size==20)
            val photo=BitmapFactory.decodeResource(targetContext.resources,R.drawable.sample11)
            for(i in crafts.indices){
                val grid=lib.process(photo,Options(craft=i))
                check(grid.counts().sum()==grid.width*grid.height)
                for(mode in 0..2)render(grid,mode,limit=380).recycle()
            }
            val label=lettering("Дом ♥\nHome",lib.letters,lib.palettes.first().first(),1,1,true,false)
            check(label.counts().first()>0)
            val original=lib.files().toSet()
            lib.save(label,"Test")
            val copy=lib.files().single{it !in original}
            try {check(lib.load(copy).second.cells.contentEquals(label.cells))}finally{copy.delete()}
            val file=File.createTempFile("chart",".pdf",targetContext.cacheDir)
            try {
                file.outputStream().use {exportPdf(it,lib.process(photo,Options()),"Sample")}
                PdfRenderer(ParcelFileDescriptor.open(file,ParcelFileDescriptor.MODE_READ_ONLY)).use{check(it.pageCount==5)}
            }finally{file.delete()}
            runOnMainSync{activity.finish()}
            result.putString("status","PASS: activity, 10 crafts, 30 previews, lettering, save/load, 5-page PDF")
            finish(Activity.RESULT_OK,result)
        } catch(e:Throwable){
            result.putString("error",e.stackTraceToString())
            finish(Activity.RESULT_CANCELED,result)
        }
    }
}
