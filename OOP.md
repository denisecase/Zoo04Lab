# Object-Oriented Programming at the Zoo

Visit [Floppy](https://denisecase.github.io/Zoo04Lab/zoo/animal-24.html) and [Lioness](https://denisecase.github.io/Zoo04Lab/zoo/animal-37.html).
Find the lines beginning with “When I move” in each demonstration.
Why does one animal walk while the other hunts?

## Classes and objects

A **class** describes what an object can store and do.
An **object** is an instance of a class.
In [FloppyGroup.java](src/main/java/edu/nwmissouri/zoo04lab/FloppyGroup.java), `create()` constructs several objects of the same class, including `new Floppy("Aquatic")` and `new Floppy("Soil")`.
Each has its own name.
Follow the loop in `run()` to see which methods the group calls on each object.

## Abstraction and inheritance

**Abstraction** lets a caller ask an animal to move without deciding how it moves.
[Animal.java](src/main/java/edu/nwmissouri/zoo04lab/Animal.java) is an **abstract class**.
You cannot create an instance with `new Animal("Sam")`.
It provides a working `getName()` method and declares **abstract methods** `move()` and `speak()` without bodies.

Through **inheritance**, [Floppy](src/main/java/edu/nwmissouri/zoo04lab/Floppy.java) and [Lioness](src/main/java/edu/nwmissouri/zoo04lab/Lioness.java) extend Animal and inherit `getName()`.
Each concrete class must have implementations of both abstract methods.

## Overriding and polymorphism

**Overriding** means supplying a subclass implementation of an inherited method.
Compare the two implementations of `move()`.
Try this example inside a method in the Zoo package, where the Lioness constructor is accessible.

```java
Animal animal = new Floppy("Aquatic");
animal.move();
animal = new Lioness("Sam");
animal.move();
```

The variable keeps the type `Animal`.
Java chooses the implementation at runtime based on the object it refers to.
That is **polymorphism**.
Look in [LionessGroup.java](src/main/java/edu/nwmissouri/zoo04lab/LionessGroup.java) to find the call that produces the hunting line.

## Encapsulation

**Encapsulation** groups data with behavior and controls access to that data.
Callers can use `getName()` without knowing how a name is stored.
The Zoo uses a `protected` name field, so classes in the same package and subclasses can access it directly.
A private field would give the defining class more control over changes.

## SOLID principles

Use these [design principles](https://en.wikipedia.org/wiki/SOLID) as questions when reading the student code.

- **Single responsibility**
  Which changes belong in an animal class and which belong in the web page?
- **Open-closed**
  Can a new animal join the demonstration without editing existing code?
  The Zoo discovers group names from files, but the controller still has a numbered switch.
- **Liskov substitution**
  Can a caller rely on the Animal contract for every concrete animal?
- **Interface segregation**
  If a caller only needs movement, what other operations does it need to know about?
- **Dependency inversion**
  Could a method accept an Animal and let its caller choose the concrete class?

Try tracing the walking line from [FloppyGroupTest.java](src/test/java/edu/nwmissouri/zoo04lab/FloppyGroupTest.java) through the group to the animal.
Which behavior does the test actually check?
