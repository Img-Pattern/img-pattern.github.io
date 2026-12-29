package io.github.imgpattern

import org.junit.Assert.*
import org.junit.Test

class EngineTest {
    private val white=Shade("W","White",-1)
    private val black=Shade("B","Black",0xff000000.toInt())
    private val colors=listOf(white,black)
    @Test fun cleanup(){
        val pixels=IntArray(25){-1}
        pixels[12]=black.color
        val options=Options(width=5,brand=7,clean=false)
        assertArrayEquals(intArrayOf(24,1),convert(pixels,options,colors).counts())
        assertArrayEquals(intArrayOf(25,0),convert(pixels,options.copy(clean=true),colors).counts())
    }
    @Test fun solidPhoto(){
        val grid=convert(IntArray(160){0xff111111.toInt()},Options(),colors)
        assertEquals(listOf(black),grid.colors)
        assertEquals(2,grid.height)
    }
    @Test fun limit(){
        val image=IntArray(6400){it*139}
        val grid=convert(image,Options(limit=8,brand=8),emptyList())
        assertEquals(8,grid.colors.size)
        assertEquals(image.size,grid.counts().sum())
    }
    @Test fun alphabet(){
        val glyphs=mapOf('Я' to listOf(31,17,17,31,5,9,17))
        val g=lettering("я\nЯ",glyphs,black,1,1,false,false)
        assertEquals(11,g.width)
        assertEquals(22,g.height)
        assertEquals(40,g.counts().first())
        assertTrue(g.cells[0]<0)
    }
    @Test(expected=IllegalArgumentException::class) fun longLine(){
        lettering("Z".repeat(100),emptyMap(),black,1,1,false,true)
    }
}
