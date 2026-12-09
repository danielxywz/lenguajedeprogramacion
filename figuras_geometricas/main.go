package main

import (
	"fmt"
	"math"
)

type Figura interface {
	Area() float64
	Perimetro() float64
	nombre() string
}

type Rectangulo struct {
	largo, arncho float64
}

type Circulo struct {
	radio float64
}

type Triangulo struct {
	a, b, c float64
}

func (r Rectangulo) Area() float64 {
	area := r.largo * r.arncho
	return area
}

func (r Rectangulo) Perimetro() float64 {
	peri := 2 * (r.largo + r.arncho)
	return peri
}

func (r Rectangulo) nombre() string {
	nombre := "Rectangulo"
	return nombre
}

func (c Circulo) Area() float64 {
	area := math.Pi * c.radio * c.radio
	return area
}

func (c Circulo) Perimetro() float64 {
	peri := 2 * math.Pi * c.radio
	return peri
}

func (c Circulo) nombre() string {
	nombre := "Circulo"
	return nombre
}

func (t Triangulo) Area() float64 {
	sempi := (t.a + t.b + t.c) / 2
	area := math.Sqrt(sempi * ((sempi - t.a) * (sempi - t.b) * (sempi - t.c)))
	return area
}

func (t Triangulo) Perimetro() float64 {
	peri := t.a + t.b + t.c
	return peri
}

func (t Triangulo) nombre() string {
	nombre := "Triangulo"
	return nombre
}

func imprimitFigura(f Figura) {
	fmt.Printf("%-4.2f    	%-4.2f		%-6s\n", f.Area(), f.Perimetro(), f.nombre())
}

func main() {
	var rect Rectangulo
	rect.largo = 3
	rect.arncho = 4
	var cir Circulo
	cir.radio = 5
	var tri Triangulo
	tri.a = 2
	tri.b = 3
	tri.c = 4
	fmt.Println("Area		Perimetro	Figura")
	fmt.Println("-----------------------------------------")
	imprimitFigura(rect)
	imprimitFigura(cir)
	imprimitFigura(tri)
}
