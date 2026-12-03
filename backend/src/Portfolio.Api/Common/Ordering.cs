namespace Portfolio.Api.Common;

public static class Ordering
{
    /// <summary>
    /// Renumbers SortOrder 0, 1, 2… following <paramref name="ids"/>.
    /// Items whose id is not listed keep their relative order, after the listed ones; unknown ids are ignored.
    /// </summary>
    public static void Apply<T>(IEnumerable<T> items, IReadOnlyList<int> ids, Func<T, int> id, Func<T, int> sortOrder, Action<T, int> setSortOrder)
    {
        var position = ids.Distinct().Select((itemId, index) => (itemId, index)).ToDictionary(x => x.itemId, x => x.index);
        var ordered = items
            .OrderBy(item => position.GetValueOrDefault(id(item), int.MaxValue))
            .ThenBy(sortOrder)
            .ToList();
        for (var i = 0; i < ordered.Count; i++) setSortOrder(ordered[i], i);
    }
}
