using System.ComponentModel.DataAnnotations;

namespace Portfolio.Api.DTOs;

/// <summary>Body of PUT …/order: every id, in the new display order.</summary>
/// <remarks>Unknown ids are ignored; items left out keep their order, after the listed ones.</remarks>
public record OrderRequest([Required, MaxLength(1000)] List<int> Ids);
