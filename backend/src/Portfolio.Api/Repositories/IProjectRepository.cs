using Portfolio.Api.Entities;

namespace Portfolio.Api.Repositories;

public interface IProjectRepository
{
    Task<List<Project>> GetAllAsync(CancellationToken ct = default);
    Task<Project?> GetByIdAsync(int id, CancellationToken ct = default);
    Task<Project?> GetBySlugAsync(string slug, CancellationToken ct = default);

    /// <param name="exceptId">Ignore this project (the one being updated).</param>
    Task<bool> SlugExistsAsync(string slug, int? exceptId = null, CancellationToken ct = default);

    /// <summary>Tracked, without translations or tags: for changing <see cref="Project.SortOrder"/>.</summary>
    Task<List<Project>> GetAllForOrderAsync(CancellationToken ct = default);

    /// <returns>Smallest SortOrder, or null if there is no project.</returns>
    Task<int?> GetMinSortOrderAsync(CancellationToken ct = default);

    Task AddAsync(Project project, CancellationToken ct = default);
    void Remove(Project project);
    Task SaveChangesAsync(CancellationToken ct = default);
}
