// C# Theme Torture Test
// Purpose: Exercise as many C# tokens & constructs as possible for theme validation.
// Save as: theme-tester.cs

// ===================== Using directives & aliases =====================
using System;
using System.Buffers;
using System.Buffers.Text;
using System.Collections.Generic;
using System.Collections.Immutable;
using System.Diagnostics;
using System.Diagnostics.CodeAnalysis;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Numerics;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Text;
using static System.Math;
using IO = System.IO;

// ===================== File-scoped namespace =====================
namespace ThemeTester;

// ===================== Attributes =====================
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method | AttributeTargets.Property)]
public sealed class DemoAttribute : Attribute
{
    public DemoAttribute(string name) => Name = name;
    public string Name { get; }
}

// ===================== Records, Classes, Structs, Interfaces, Enums =====================
public interface IEntity { Guid Id { get; } }

public enum Color : byte { Red = 1, Green, Blue }

public readonly record struct Point(int X, int Y);

public record User(Guid Id, string Name, int? Age);

public struct LegacyStruct
{
    public int Field;
    public readonly int ReadOnlyProp => Field;
}

public abstract class BaseService : IDisposable
{
    protected DateTime _created = DateTime.UtcNow;
    private int _counter;
    public static string Version { get; private set; } = "1.0.0";

    public int Counter
    {
        get => _counter;
        protected set => _counter = value;
    }

    public abstract string Describe();

    public virtual void Dispose() { /* no-op */ }

    static BaseService()
    {
        Version = Version.ToUpperInvariant();
    }
}

public sealed class Box<T> : BaseService where T : notnull
{
    public required T Value { get; init; }
    public override string Describe() => $"Box<{typeof(T).Name}>#{Value}";
}

// ===================== Delegates, Events, Lambdas =====================
public delegate int Transformer(int x);

public class EventSource
{
    public event EventHandler<string>? Message;
    public void Raise(string msg) => Message?.Invoke(this, msg);
}

// ===================== Generics, Constraints, where clauses =====================
public static class Algorithms
{
    public static T Identity<T>(T value) => value;

    public static T Max<T>(IEnumerable<T> items) where T : IComparable<T>
        => items.Aggregate((a, b) => a.CompareTo(b) >= 0 ? a : b);
}

// ===================== Pattern Matching, switch expressions, list patterns =====================
public static class Geometry
{
    public static double Area(object shape) => shape switch
    {
        Circle(var r) => PI * r * r,
        Square(var s) => s * s,
        Triangle(var b, var h) => 0.5 * b * h,
        [var a, var b, var c] => Perimeter((a, b, c)) / 2.0, // list pattern example
        _ => double.NaN
    };

    public static double Perimeter((double a, double b, double c) t) => t.a + t.b + t.c;
}

public readonly record struct Circle(double Radius);
public readonly record struct Square(double Size);
public readonly record struct Triangle(double Base, double Height);

// ===================== Unsafe, stackalloc, spans =====================
public static class LowLevel
{
    public static unsafe int Sum(byte[] data)
    {
        fixed (byte* p = data)
        {
            int sum = 0;
            for (int i = 0; i < data.Length; i++) sum += p[i];
            return sum;
        }
    }

    public static int CountSpaces(ReadOnlySpan<char> span)
    {
        int count = 0;
        foreach (var ch in span) if (ch == ' ') count++;
        return count;
    }

    public static Span<int> StackNumbers(int n)
    {
        Span<int> s = stackalloc int[n];
        for (int i = 0; i < n; i++) s[i] = i;
        return s;
    }
}

// ===================== Nullable Reference Types, LINQ, Tuples =====================
public static class Queries
{
    public static (string Name, int Len) LongestName(IEnumerable<User> users)
        => users.OrderByDescending(u => u.Name.Length).Select(u => (u.Name, u.Name.Length)).First();

    public static IEnumerable<string> NamesOrUnknown(IEnumerable<User?> users)
        => users.Select(u => u?.Name ?? "<unknown>");
}

// ===================== Indexers, Properties, Operators =====================
public class Matrix
{
    private readonly double[,] _m;
    public Matrix(int r, int c) => _m = new double[r, c];
    public double this[int r, int c]
    {
        get => _m[r, c];
        set => _m[r, c] = value;
    }

    public static Matrix operator +(Matrix a, Matrix b)
    {
        var r = a._m.GetLength(0); var c = a._m.GetLength(1);
        var m = new Matrix(r, c);
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++)
                m[i, j] = a[i, j] + b[i, j];
        return m;
    }
}

// ===================== Async/Await, IAsyncEnumerable =====================
public static class AsyncDemo
{
    public static async Task<string> FetchAsync(Uri uri)
    {
        await Task.Delay(10);
        return $"GET {uri} -> 200";
    }

    public static async IAsyncEnumerable<int> CounterAsync(int start, int count)
    {
        for (var i = 0; i < count; i++) { await Task.Yield(); yield return start + i; }
    }
}

// ===================== Raw, Verbatim & Interpolated Strings =====================
public static class Strings
{
    public static string MultiLine = @"Verbatim string with ""quotes"" and newlines
Line 2
Line 3";

    public static string Raw = """
        Raw string "quotes" and {braces}
        Many lines!
        """.Trim();

    public static string Interp(User u) => $"Hello {u.Name}, id={u.Id}, date={DateTime.Now:O}";
}

// ===================== Exceptions, using, lock, checked =====================
public static class Blocks
{
    public static int SafeAdd(int a, int b)
    {
        try
        {
            checked { return a + b; }
        }
        catch (OverflowException ex)
        {
            Console.Error.WriteLine(ex.Message);
            return int.MaxValue;
        }
        finally
        {
            // cleanup
        }
    }

    public static void IOExample(string path)
    {
        using var fs = IO.File.OpenRead(path);
        lock (fs) { /* highlight lock */ }
    }
}

// ===================== Main entry with top-level statements style =====================
public static class Program
{
    public static event Action? Started;

    [Demo("Run")]
    public static async Task Main()
    {
        Started += () => Console.WriteLine("Started!");
        Started?.Invoke();

        var b = new Box<string> { Value = "value" };
        Console.WriteLine(b.Describe());

        var m1 = new Matrix(2, 2); var m2 = new Matrix(2, 2);
        m1[0, 0] = 1; m2[0, 0] = 2; Console.WriteLine((m1 + m2)[0, 0]);

        var (name, len) = Queries.LongestName(new[]
        {
            new User(Guid.NewGuid(), "Ada", 28),
            new User(Guid.NewGuid(), "Alan", null)
        });
        Console.WriteLine($"Longest: {name} ({len})");

        var s = Strings.Interp(new User(Guid.NewGuid(), "Linus", null));
        Console.WriteLine(s);

        Console.WriteLine(Geometry.Area(new Circle(2)));
        Console.WriteLine(Geometry.Area(new[] { 3.0, 4.0, 5.0 }));

        Console.WriteLine(await AsyncDemo.FetchAsync(new Uri("https://example.com")));
        await foreach (var i in AsyncDemo.CounterAsync(10, 3)) Console.WriteLine(i);

        var src = new EventSource();
        src.Message += (_, msg) => Console.WriteLine($"MSG: {msg}");
        src.Raise("hello");

        Console.WriteLine(Blocks.SafeAdd(int.MaxValue, 1));
    }
}
