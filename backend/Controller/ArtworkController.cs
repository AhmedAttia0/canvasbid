using canvasBid.Data;
using canvasBid.Dtos;
using canvasBid.Hubs;
using canvasBid.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
namespace canvasBid.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ArtworkController : ControllerBase
    {
        private readonly dbContext _context;
        private readonly IHubContext<BidHub> _hub;
        private readonly UserManager<User> _userManager;
        public ArtworkController(dbContext context, IHubContext<BidHub> hub, UserManager<User> userManager)
        {
            _context = context;
            _hub = hub;
            _userManager = userManager;
        }

        [Authorize(Roles = "Artist")]
        [HttpPost]
        [Consumes("multipart/form-data")]
public async Task<IActionResult> Create([FromForm] CreateArtDto dto)
{
    var artistUser = await _userManager.FindByIdAsync(dto.artistId);

    if (artistUser == null)
        return NotFound("Artist not found");

    var roles = await _userManager.GetRolesAsync(artistUser);
    if (!roles.Contains("Artist"))
        return BadRequest("User is not an Artist");

    if (artistUser.Status != AccountStatus.Approved)
        return BadRequest("Artist account is not approved yet");

  
    if (dto.StartTime < DateTime.UtcNow)
        return BadRequest("Start time cannot be in the past.");

    if (dto.StartTime >= dto.EndTime)
        return BadRequest("End time must be after start time.");

    byte[]? imageBytes = null;

    if (dto.Image != null)
    {
        using var ms = new MemoryStream();
        await dto.Image.CopyToAsync(ms);
        imageBytes = ms.ToArray();
    }

    var artwork = new Artworks
    {
        title = dto.title,
        discreption = dto.discreption,
        buyNowPrice = dto.buyNowPrice,
        intialPrice = dto.intialPrice,
        category = dto.category,
        Image = imageBytes,
        userId = dto.artistId,
        status = ArtworkStatus.Pending,
        StartTime = dto.StartTime,  
        EndTime = dto.EndTime        
    };

    _context.Artwork.Add(artwork);
    await _context.SaveChangesAsync();

    if (dto.Tags != null && dto.Tags.Any())
    {
        foreach (var tagName in dto.Tags)
        {
            var tag = new Tags { tag = tagName, ArtworkId = artwork.artworkId };
            _context.Tags.Add(tag);
            await _context.SaveChangesAsync();

            var artworkTag = new ArtworkTags
            {
                ArtworkId = artwork.artworkId,
                TagId = tag.tagId
            };
            _context.ArtworkTags.Add(artworkTag);
        }
        await _context.SaveChangesAsync();
    }

    var result = _context.Artwork
        .Include(a => a.ArtworkTags)
        .ThenInclude(at => at.Tag)
        .Include(a => a.user)
        .FirstOrDefault(a => a.artworkId == artwork.artworkId);

    return Ok(new
    {
        result.artworkId,
        result.title,
        result.discreption,
        result.buyNowPrice,
        result.intialPrice,
        result.category,
        result.status,
        result.StartTime,  
        result.EndTime,     
        artistName = result.user.name,
        tags = result.ArtworkTags.Select(at => at.Tag.tag).ToList()
    });
}
        

        [Authorize(Roles = "Artist")]
        [HttpPut("{id}")]
        [Consumes("multipart/form-data")]
       public async Task<IActionResult> Update(int id, [FromForm] UpdateArtDto dto)
{
    var artistUser = await _userManager.FindByIdAsync(dto.artistId);

    if (artistUser == null)
        return NotFound("Artist not found");

    var roles = await _userManager.GetRolesAsync(artistUser);
    if (!roles.Contains("Artist"))
        return BadRequest("User is not an Artist");

    if (artistUser.Status != AccountStatus.Approved)
        return BadRequest("Artist account is not approved yet");

    var artwork = _context.Artwork.Find(id);

    if (artwork == null)
        return NotFound("Artwork not found");

    if (artwork.userId != dto.artistId)
        return Unauthorized("You are not the owner of this artwork");

    if (dto.title != null)
        artwork.title = dto.title;

    if (dto.discreption != null)
        artwork.discreption = dto.discreption;

    if (dto.buyNowPrice.HasValue)
        artwork.buyNowPrice = dto.buyNowPrice.Value;

    if (dto.intialPrice.HasValue)
        artwork.intialPrice = dto.intialPrice.Value;

    if (dto.category != null)
        artwork.category = dto.category;

    if (dto.Image != null)
    {
        using var ms = new MemoryStream();
        await dto.Image.CopyToAsync(ms);
        artwork.Image = ms.ToArray();
    }

    if (dto.StartTime != null || dto.EndTime != null)
    {
        var newStart = dto.StartTime != null ? (DateTime)dto.StartTime : artwork.StartTime;
        var newEnd = dto.EndTime != null ? (DateTime)dto.EndTime : artwork.EndTime;


        if (newStart < DateTime.UtcNow)
            return BadRequest("Start time cannot be in the past.");

        if (newStart >= newEnd)
            return BadRequest("End time must be after start time.");

        artwork.StartTime = newStart;
        artwork.EndTime = newEnd;
    }

    if (dto.Tags != null && dto.Tags.Any())
    {
        var oldTags = _context.ArtworkTags.Where(at => at.ArtworkId == id);
        _context.ArtworkTags.RemoveRange(oldTags);

        foreach (var tagName in dto.Tags)
        {
            var tag = new Tags { tag = tagName, ArtworkId = artwork.artworkId };
            _context.Tags.Add(tag);
            _context.SaveChanges();

            var artworkTag = new ArtworkTags
            {
                ArtworkId = artwork.artworkId,
                TagId = tag.tagId
            };
            _context.ArtworkTags.Add(artworkTag);
        }
    }

    artwork.status = ArtworkStatus.Pending;
    _context.SaveChanges();

    var result = _context.Artwork
        .Include(a => a.ArtworkTags)
        .ThenInclude(at => at.Tag)
        .Include(a => a.user)
        .FirstOrDefault(a => a.artworkId == id);

    return Ok(new
    {
        result.artworkId,
        result.title,
        result.discreption,
        result.buyNowPrice,
        result.intialPrice,
        result.category,
        result.status,
        result.StartTime,  
        result.EndTime,     
        artistName = result.user.name,
        tags = result.ArtworkTags.Select(at => at.Tag.tag).ToList()
    });
}

        

        [Authorize(Roles = "Artist")]
        [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            var artwork = _context.Artwork.Find(id);

            if (artwork == null) return NotFound();

            if (artwork.userId != User.FindFirstValue(ClaimTypes.NameIdentifier))
                return Unauthorized();

            var artworkTags = _context.ArtworkTags.Where(at => at.ArtworkId == id);
            _context.ArtworkTags.RemoveRange(artworkTags);

            var tags = _context.Tags.Where(t => t.ArtworkId == id);
            _context.Tags.RemoveRange(tags);

            var watchlist = _context.Watchlists.Where(w => w.ArtworkId == id);
            _context.Watchlists.RemoveRange(watchlist);

            var viewArtworks = _context.Set<Viewartworks>().Where(v => v.artworkId == id);
            _context.Set<Viewartworks>().RemoveRange(viewArtworks);

            var bidIds = _context.Bid.Where(b => b.ArtworkId == id).Select(b => b.bid_id).ToList();
            if (bidIds.Count > 0)
            {
                var viewBids = _context.UserBids.Where(v => bidIds.Contains(v.BidId));
                _context.UserBids.RemoveRange(viewBids);

                var bids = _context.Bid.Where(b => bidIds.Contains(b.bid_id));
                _context.Bid.RemoveRange(bids);
            }

            _context.Artwork.Remove(artwork);
            _context.SaveChanges();

            return Ok();
        }
        

        [Authorize(Roles = "Artist")]
        [HttpGet("my-artworks")]
        public IActionResult GetMyArtworks()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var artworks = _context.Artwork
                .Where(a => a.userId == userId)
                .Include(a => a.user)
                .Include(a => a.ArtworkTags)
                .ThenInclude(at => at.Tag)
                .Select(a => new
                {
                    a.artworkId,
                    a.title,
                    a.discreption,
                    a.buyNowPrice,
                    a.intialPrice,
                    a.category,
                    a.status,
                    a.StartTime,
                    a.EndTime,
                    artistName = a.user.name,
                    tags = a.ArtworkTags.Select(at => at.Tag.tag).ToList()
                })
                .ToList();

            return Ok(artworks);
        }
        

        [Authorize(Roles = "Admin")]
        [HttpPost("approve/{id}")]
        public IActionResult Approve(int id)
        {
            var artwork = _context.Artwork.Find(id);

            if (artwork == null) return NotFound();

            artwork.status = ArtworkStatus.Approved;
            _context.SaveChanges();

            return Ok("Approved");
        }
        

        [Authorize(Roles = "Admin")]
        [HttpGet("pending")]
        public IActionResult GetPending()
        {
            var artworks = _context.Artwork
                .Where(a => a.status == ArtworkStatus.Pending)
                .Include(a => a.user)
                .Include(a => a.ArtworkTags)
                .ThenInclude(at => at.Tag)
                .Select(a => new
                {
                    a.artworkId,
                    a.title,
                    a.discreption,
                    a.buyNowPrice,
                    a.intialPrice,
                    a.category,
                    a.status,
                    a.StartTime,
                    a.EndTime,
                    artistName = a.user.name,
                    tags = a.ArtworkTags.Select(at => at.Tag.tag).ToList()
                })
                .ToList();

            return Ok(artworks);
        }
        

        
        [Authorize(Roles = "Admin")]
        [HttpPost("reject/{id}")]
        public IActionResult Reject(int id)
        {
            var artwork = _context.Artwork.Find(id);

            if (artwork == null) return NotFound();

            artwork.status = ArtworkStatus.Rejected;
            _context.SaveChanges();

            return Ok("Rejected");
        }
        

        [AllowAnonymous]
        [HttpGet("all")]
        public IActionResult GetAllArtworks()
        {
            var artworks = _context.Artwork
                .Where(a => a.status == ArtworkStatus.Approved || a.status == ArtworkStatus.Sold)
                .Include(a => a.user)
                .Include(a => a.ArtworkTags)
                .ThenInclude(at => at.Tag)
                .Select(a => new
                {
                    a.artworkId,
                    a.title,
                    a.discreption,
                    a.buyNowPrice,
                    a.intialPrice,
                    a.category,
                    a.status,
                    a.StartTime,
                    a.EndTime,
                    artistName = a.user.name,
                    tags = a.ArtworkTags.Select(at => at.Tag.tag).ToList()
                })
                .ToList();

            return Ok(artworks);
        }
        

        [Authorize(Roles = "Buyer")]
        [HttpGet]
        public IActionResult GetAll()
        {
            var artworks = _context.Artwork
                .Where(a => a.status == ArtworkStatus.Approved || a.status == ArtworkStatus.Sold)
                .Include(a => a.user)
                .Include(a => a.ArtworkTags)
                .ThenInclude(at => at.Tag)
                .Select(a => new
                {
                    a.artworkId,
                    a.title,
                    a.discreption,
                    a.buyNowPrice,
                    a.intialPrice,
                    a.category,
                    a.status,
                    a.StartTime,
                    a.EndTime,
                    artistName = a.user.name,
                    tags = a.ArtworkTags.Select(at => at.Tag.tag).ToList()
                })
                .ToList();

            return Ok(artworks);
        }
        

        [AllowAnonymous]
        [HttpGet("{id}/image")]
        public IActionResult GetImage(int id)
        {
            var artwork = _context.Artwork.Find(id);

            if (artwork == null)
                return NotFound("Artwork not found");

            if (artwork.Image == null || artwork.Image.Length == 0)
                return NotFound("Image not found");

            var contentType = GetImageContentType(artwork.Image);
            Response.Headers.CacheControl = "public, max-age=86400";
            return File(artwork.Image, contentType);
        }
        

        [Authorize(Roles = "Buyer")]
[HttpDelete("watchlist/{artworkId}")]
public IActionResult RemoveFromWatchlist(int artworkId)
{
    var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

    var watch = _context.Watchlists
        .FirstOrDefault(x => x.UserId == userId && x.ArtworkId == artworkId);

    if (watch == null)
        return NotFound("Artwork not found in watchlist");

    _context.Watchlists.Remove(watch);
    _context.SaveChanges();

    return Ok(new
    {
        message = "Removed from watchlist"
    });
}
        

        [HttpGet("filter")]
        public IActionResult Filter(string? artist, string? category, string? tag)
        {
            var query = _context.Artwork
                .Include(a => a.ArtworkTags)
                .ThenInclude(at => at.Tag)
                .Include(a => a.user)
                .Where(a => a.status == ArtworkStatus.Approved || a.status == ArtworkStatus.Sold);

            if (!string.IsNullOrEmpty(artist))
                query = query.Where(a => a.user.name.Contains(artist));

            if (!string.IsNullOrEmpty(category))
                query = query.Where(a => a.category == category);

            if (!string.IsNullOrEmpty(tag))
                query = query.Where(a =>
                    a.ArtworkTags.Any(at => at.Tag.tag.Contains(tag)));

            return Ok(query.Select(a => new {
                a.artworkId,
                a.title,
                a.discreption,
                a.buyNowPrice,
                a.intialPrice,
                a.category,
                a.status,
                artistName = a.user.name,
                tags = a.ArtworkTags.Select(at => at.Tag.tag).ToList()
            }).ToList());
        }
        


        [Authorize(Roles = "Buyer")]
        [HttpPost("watchlist/{artworkId}")]
        public IActionResult AddToWatchlist(int artworkId)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var artwork = _context.Artwork.Find(artworkId);

            if (artwork == null)
                return NotFound("Artwork not found");

            if (artwork.status != ArtworkStatus.Approved && artwork.status != ArtworkStatus.Sold)
                return BadRequest("Artwork is not approved yet");

            var exists = _context.Watchlists
                .Any(x => x.UserId == userId && x.ArtworkId == artworkId);

            if (exists)
                return BadRequest("Already added");

            var watch = new Watchlist
            {
                UserId = userId,
                ArtworkId = artworkId
            };

            _context.Watchlists.Add(watch);
            _context.SaveChanges();

            return Ok(new
            {
                message = "Added to watchlist",
                artwork = new
                {
                    artwork.Image
                }
            });
        }
        


        [Authorize(Roles = "Buyer")]
        [HttpGet("watchlist")]
        public IActionResult GetWatchlist()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var list = _context.Watchlists
            .Where(x => x.UserId == userId)
            .Include(x => x.Artwork)
            .Select(x => new watchlistResDto
          {
             ArtworkId = x.Artwork.artworkId,
             Title = x.Artwork.title,
             Price = x.Artwork.intialPrice
             })
              .ToList();

            return Ok(list);
        }
        

        [Authorize(Roles = "Artist")]
        [HttpPost("extend/{id}")]
        public async Task<IActionResult> Extend(int id, int minutes)
        {
            var artwork = _context.Artwork.Find(id);

            if (artwork == null)
                return NotFound();

            if (artwork.status != ArtworkStatus.Approved)
                return BadRequest("Cannot extend auction for non-approved artwork.");

            artwork.EndTime = artwork.EndTime.AddMinutes(minutes);

            _context.SaveChanges();
            await _hub.Clients.All
                .SendAsync("AuctionExtended", id, artwork.EndTime);

            return Ok("Extended");
        }
        

        [HttpGet("tags")]
         public async Task<IActionResult> GetAllTags()
       {
             var tags = await _context.Tags
             .Select(t => new
            {
                 t.tagId,
                 t.tag
              })
            .ToListAsync();

            return Ok(tags);
         }
        
        
        [AllowAnonymous]
        [HttpGet("{id}")]
       public IActionResult GetArtworkById(int id)
        {
          var artwork = _context.Artwork
             .Where(a => a.artworkId == id) 
             .Include(a => a.ArtworkTags)
             .ThenInclude(at => at.Tag)
             .Include(a => a.user)
             .FirstOrDefault();

            if (artwork == null)
              return NotFound("Artwork not found");

           if (artwork.status != ArtworkStatus.Approved && artwork.status != ArtworkStatus.Sold)
               return BadRequest($"Artwork is {artwork.status}");  

           return Ok(new
         {
           artwork.artworkId,
           artwork.title,
           artwork.discreption,
           artwork.buyNowPrice,
           artwork.intialPrice,
           artwork.category,
           artwork.status,
           artwork.StartTime,
           artwork.EndTime,
           artistName = artwork.user.name,
           tags = artwork.ArtworkTags.Select(at => at.Tag.tag).ToList()
           });
        }

        private static string GetImageContentType(byte[] imageBytes)
        {
            if (imageBytes.Length >= 4)
            {
                if (imageBytes[0] == 0xFF && imageBytes[1] == 0xD8)
                    return "image/jpeg";

                if (imageBytes[0] == 0x89 && imageBytes[1] == 0x50 && imageBytes[2] == 0x4E && imageBytes[3] == 0x47)
                    return "image/png";

                if (imageBytes[0] == 0x47 && imageBytes[1] == 0x49 && imageBytes[2] == 0x46 && imageBytes[3] == 0x38)
                    return "image/gif";

                if (imageBytes.Length >= 12 && imageBytes[0] == 0x52 && imageBytes[1] == 0x49 && imageBytes[2] == 0x46 && imageBytes[3] == 0x46
                    && imageBytes[8] == 0x57 && imageBytes[9] == 0x45 && imageBytes[10] == 0x42 && imageBytes[11] == 0x50)
                    return "image/webp";
            }

            return "application/octet-stream";
        }

    }
}
 
